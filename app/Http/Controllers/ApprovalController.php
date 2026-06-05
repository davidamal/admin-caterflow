<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\SupplierContractUpload;
use App\Models\SupplierContractProduct;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use App\Models\Admin;

class ApprovalController extends Controller
{
    public function index(): Response
    {
        $query = SupplierContractUpload::with(['supplier', 'contract.connection.organisation'])
            ->whereIn('status', ['pending', 'partial']);

        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            $query->whereHas('contract.connection', function ($q) use ($user) {
                $q->where('organisation_id', $user->organisation_id);
            });
        }

        $pendingUploads = $query->orderByDesc('created_at')->get();

        return Inertia::render('admin/approvals/index', [
            'uploads' => $pendingUploads->map(fn ($u) => [
                'id' => $u->id,
                'supplier_name' => $u->supplier->name,
                'contract_name' => $u->contract->name,
                'organisation_name' => $u->contract->connection->organisation->name,
                'filename' => $u->filename,
                'created_at' => $u->created_at->format('Y-m-d H:i'),
            ]),
        ]);
    }

    public function show(Request $request, SupplierContractUpload $upload): Response
    {
        $upload->load(['supplier', 'contract.connection.organisation']);

        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            abort_unless((int) $upload->contract->connection->organisation_id === (int) $user->organisation_id, 403);
        }

        $search = $request->input('search');

        $query = SupplierContractProduct::with('product')
            ->where('upload_id', $upload->id);

        if ($search) {
            $query->whereHas('product', function ($q) use ($search) {
                $q->where('global_product_name', 'like', "%{$search}%")
                  ->orWhere('product_code', 'like', "%{$search}%");
            });
        }

        $paginatedProducts = $query->paginate(30)->withQueryString();

        $products = collect($paginatedProducts->items())->map(function ($newItem) use ($upload) {
            // Find the currently approved price for this product in this contract
            $oldItem = SupplierContractProduct::where('contract_id', $upload->contract_id)
                ->where('product_id', $newItem->product_id)
                ->where('is_approved', true)
                ->where('upload_id', '!=', $upload->id)
                ->first();

            $oldPrice = $oldItem ? (float) $oldItem->contract_price : null;
            $newPrice = (float) $newItem->contract_price;
            $diff = $oldPrice && $oldPrice > 0 ? (($newPrice - $oldPrice) / $oldPrice) * 100 : null;

            return [
                'id' => $newItem->id,
                'product_name' => $newItem->product?->global_product_name ?? 'Unknown Product',
                'product_code' => $newItem->product?->product_code ?? 'N/A',
                'old_price' => $oldPrice,
                'new_price' => $newPrice,
                'diff_percent' => $diff !== null ? round($diff, 2) : null,
                'is_new' => !$oldPrice,
                'is_approved' => $newItem->is_approved,
            ];
        });

        // Summary Stats across ALL products in this upload
        $stats = DB::table('supplier_contract_products as new')
            ->leftJoin('supplier_contract_products as old', function($join) {
                $join->on('new.product_id', '=', 'old.product_id')
                     ->on('new.contract_id', '=', 'old.contract_id')
                     ->where('old.is_approved', '=', true);
            })
            ->where('new.upload_id', $upload->id)
            ->selectRaw("
                COUNT(CASE WHEN old.id IS NULL THEN 1 END) as new_products,
                COUNT(CASE WHEN old.id IS NOT NULL AND new.contract_price > old.contract_price THEN 1 END) as increases,
                COUNT(CASE WHEN old.id IS NOT NULL AND new.contract_price < old.contract_price THEN 1 END) as savings
            ")
            ->first();

        return Inertia::render('admin/approvals/show', [
            'upload' => [
                'id' => $upload->id,
                'supplier_name' => $upload->supplier->name,
                'contract_name' => $upload->contract->name,
                'organisation_name' => $upload->contract->connection->organisation->name,
                'filename' => $upload->filename,
                'created_at' => $upload->created_at->format('Y-m-d H:i'),
            ],
            'products' => [
                'data' => $products,
                'links' => $paginatedProducts->linkCollection(),
                'meta' => [
                    'current_page' => $paginatedProducts->currentPage(),
                    'last_page' => $paginatedProducts->lastPage(),
                    'total' => $paginatedProducts->total(),
                ]
            ],
            'stats' => $stats,
            'filters' => [
                'search' => $search ?? ''
            ]
        ]);
    }

    public function approve(Request $request, SupplierContractUpload $upload): RedirectResponse
    {
        $upload->load('contract.connection');
        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            abort_unless((int) $upload->contract->connection->organisation_id === (int) $user->organisation_id, 403);
        }

        $itemIds = $request->input('item_ids', []);

        DB::transaction(function () use ($upload, $itemIds) {
            $query = SupplierContractProduct::where('upload_id', $upload->id);
            
            if (!empty($itemIds)) {
                $query->whereIn('id', $itemIds);
            }

            $approvingItems = $query->get();

            foreach ($approvingItems as $item) {
                // 1. Mark current item as approved
                $item->update(['is_approved' => true]);

                // 2. Archive old prices for THIS product in THIS contract
                SupplierContractProduct::where('contract_id', $upload->contract_id)
                    ->where('product_id', $item->product_id)
                    ->where('upload_id', '!=', $upload->id)
                    ->update(['is_approved' => false]);
            }

            // 3. If everything is now approved (or if we approved the whole batch), mark upload as approved
            $totalInBatch = SupplierContractProduct::where('upload_id', $upload->id)->count();
            $totalApproved = SupplierContractProduct::where('upload_id', $upload->id)
                ->where('is_approved', true)
                ->count();

            if ($totalApproved >= $totalInBatch) {
                $upload->update([
                    'status' => 'approved',
                    'approved_at' => now(),
                    'approved_by' => Auth::guard('admins')->id(),
                ]);
            } else if ($totalApproved > 0) {
                 $upload->update([
                    'status' => 'partial',
                ]);
            }
        });

        return redirect()->back()->with('success', 'Selected prices have been approved and are now LIVE.');
    }

    public function reject(Request $request, SupplierContractUpload $upload): RedirectResponse
    {
        $upload->load('contract.connection');
        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            abort_unless((int) $upload->contract->connection->organisation_id === (int) $user->organisation_id, 403);
        }

        $upload->update([
            'status' => 'rejected',
        ]);

        // Products remain in the table but with is_approved = false (the default)
        // so they never hit the shop.

        return redirect()->route('admin.approvals.index')->with('success', 'Pricing batch rejected.');
    }
}

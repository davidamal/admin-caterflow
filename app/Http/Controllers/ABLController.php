<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Admin;
use App\Models\ApprovedBuyingList;
use App\Models\Organisation;
use App\Models\SupplierBusinessConnection;
use App\Models\SupplierContractProduct;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class ABLController extends Controller
{
    /**
     * Top-level index: show ALL ABLs across all connections.
     */
    public function index(): Response
    {
        $query = ApprovedBuyingList::with(['connection.organisation', 'connection.supplier']);

        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            $query->whereHas('connection', function ($q) use ($user) {
                $q->where('organisation_id', $user->organisation_id);
            });
        }

        $abls = $query->get()
            ->map(fn ($a) => [
                'id' => $a->id,
                'name' => $a->name,
                'is_active' => $a->is_active,
                'product_count' => $a->products()->count(),
                'assignment_count' => $a->assignments()->count(),
                'connection_id' => $a->connection_id,
                'supplier_name' => $a->connection->supplier->name ?? '—',
                'organisation_name' => $a->connection->organisation->name ?? '—',
            ]);

        return Inertia::render('admin/buying-lists/index', [
            'abls' => $abls,
        ]);
    }

    /**
     * Show create form: admin picks connection, names the list.
     */
    public function create(): Response
    {
        $query = SupplierBusinessConnection::with(['organisation', 'supplier']);

        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            $query->where('organisation_id', $user->organisation_id);
        }

        $connections = $query->get()
            ->map(fn ($c) => [
                'id' => $c->id,
                'label' => $c->supplier->name . ' → ' . $c->organisation->name,
            ]);

        return Inertia::render('admin/buying-lists/create', [
            'connections' => $connections,
        ]);
    }

    /**
     * Store a new ABL.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'connection_id' => 'required|exists:supplier_business_connections,id',
        ]);

        $abl = ApprovedBuyingList::create([
            'name' => $validated['name'],
            'connection_id' => $validated['connection_id'],
            'is_active' => true,
        ]);

        return redirect()->route('admin.buying-lists.edit', $abl)->with('success', 'Buying list created. Now curate the products.');
    }

    /**
     * Edit: curate products for this ABL.
     */
    public function edit(ApprovedBuyingList $abl): Response
    {
        $this->authorizeAbl($abl);

        $abl->load(['connection.organisation', 'connection.supplier', 'products', 'assignments']);

        // Get snapshotted prices for this ABL
        $prices = DB::table('abl_products')
            ->where('abl_id', $abl->id)
            ->pluck('price', 'product_id');

        // Get all approved products for this connection
        $availableProducts = SupplierContractProduct::with('product')
            ->whereHas('contract', function ($q) use ($abl) {
                $q->where('connection_id', $abl->connection_id)
                  ->where('status', true);
            })
            ->where('is_approved', true)
            ->get()
            ->unique('product_id')
            ->map(fn($cp) => [
                'id' => $cp->product->id,
                'name' => $cp->product->global_product_name,
                'code' => $cp->product->product_code,
                'contract_price' => $cp->contract_price,
            ]);

        return Inertia::render('admin/buying-lists/edit', [
            'abl' => [
                'id' => $abl->id,
                'connection_id' => $abl->connection_id,
                'name' => $abl->name,
                'is_active' => $abl->is_active,
                'product_ids' => $abl->products->pluck('id'),
                'prices' => $prices,
            ],
            'connection' => [
                'organisation_name' => $abl->connection->organisation->name,
                'supplier_name' => $abl->connection->supplier->name,
            ],
            'available_products' => $availableProducts,
        ]);
    }

    /**
     * Update ABL name, status, and product selection with price snapshots.
     */
    public function update(Request $request, ApprovedBuyingList $abl): RedirectResponse
    {
        $this->authorizeAbl($abl);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'is_active' => 'sometimes|boolean',
            'product_ids' => 'required|array',
            'product_ids.*' => 'exists:products,id',
            'prices' => 'nullable|array', // { product_id: price }
        ]);

        $abl->update([
            'name' => $validated['name'] ?? $abl->name,
            'is_active' => $validated['is_active'] ?? $abl->is_active,
        ]);

        // Get current contract prices for this connection as fallback/default
        $contractPrices = SupplierContractProduct::query()
            ->whereHas('contract', fn($q) => $q->where('connection_id', $abl->connection_id)->where('status', true))
            ->where('is_approved', true)
            ->get()
            ->unique('product_id')
            ->pluck('contract_price', 'product_id');

        // Sync with pivot data (Snapshotting)
        $syncData = [];
        foreach ($validated['product_ids'] as $id) {
            $userPrice = $validated['prices'][$id] ?? null;
            $defaultPrice = $contractPrices[$id] ?? 0;

            $syncData[$id] = [
                'price' => ($userPrice !== null && $userPrice !== '') ? (float) $userPrice : (float) $defaultPrice,
                'vat_rate' => 0, // Fallback VAT can be added here if needed
            ];
        }

        $abl->products()->sync($syncData);

        return back()->with('success', 'Buying list updated.');
    }

    /**
     * Show the assignment management view for an ABL.
     */
    public function assignments(ApprovedBuyingList $abl): Response
    {
        $this->authorizeAbl($abl);

        $abl->load(['connection.organisation', 'connection.supplier', 'assignments']);

        // Only get the parent org from the connection and its descendants
        $parentOrg = $abl->connection->organisation;
        
        // Build the full tree recursively starting from the connection parent
        $organisations = collect();
        $this->addOrgAndChildren($parentOrg, 0, $organisations);

        return Inertia::render('admin/buying-lists/assignments', [
            'abl' => [
                'id' => $abl->id,
                'name' => $abl->name,
                'assigned_organisation_ids' => $abl->assignments->pluck('id'),
            ],
            'connection' => [
                'organisation_name' => $abl->connection->organisation->name,
                'supplier_name' => $abl->connection->supplier->name,
            ],
            'organisations' => $organisations,
        ]);
    }

    /**
     * Helper to recursively add orgs to a flat list with depth info.
     */
    private function addOrgAndChildren(Organisation $org, int $depth, $list): void
    {
        $list->push([
            'id' => $org->id,
            'name' => $org->name,
            'depth' => $depth,
            'parent_id' => $org->parent_id,
        ]);

        $children = Organisation::where('parent_id', $org->id)
            ->where('is_archived', false)
            ->orderBy('name')
            ->get();

        foreach ($children as $child) {
            $this->addOrgAndChildren($child, $depth + 1, $list);
        }
    }

    /**
     * Update the org assignments for an ABL.
     */
    public function updateAssignments(Request $request, ApprovedBuyingList $abl): RedirectResponse
    {
        $this->authorizeAbl($abl);

        $validated = $request->validate([
            'assigned_organisation_ids' => 'array',
            'assigned_organisation_ids.*' => 'exists:organisations,id',
        ]);

        $abl->assignments()->sync($validated['assigned_organisation_ids'] ?? []);

        return redirect()->route('admin.buying-lists.index')->with('success', 'Assignments updated for "' . $abl->name . '".');
    }

    /**
     * Delete an ABL.
     */
    public function destroy(ApprovedBuyingList $abl): RedirectResponse
    {
        $this->authorizeAbl($abl);

        $abl->delete();
        return redirect()->route('admin.buying-lists.index')->with('success', 'Buying list deleted.');
    }

    private function authorizeAbl(ApprovedBuyingList $abl): void
    {
        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            abort_unless((int) $abl->connection->organisation_id === (int) $user->organisation_id, 403);
        }
    }
}

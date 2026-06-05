<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Admin;
use App\Models\Organisation;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        /** @var Admin $admin */
        $admin = $request->user();

        $base = Product::query();
        if ($admin->isOrgAdmin()) {
            $org = Organisation::find($admin->organisation_id);
            if ($org) {
                $orgIds = [$org->id];
                if ($org->parent_id) {
                    $orgIds[] = $org->parent_id;
                }

                $base->whereHas('contractProducts', function ($cpQ) use ($orgIds) {
                    $cpQ->where('is_approved', true)
                        ->whereHas('contract', function ($cQ) use ($orgIds) {
                            $cQ->where('status', true)
                                ->whereHas('connection', function ($connQ) use ($orgIds) {
                                    $connQ->where('status', true)
                                        ->whereIn('organisation_id', $orgIds);
                                });
                        });
                })->where(function ($q) use ($org, $orgIds) {
                    $q->whereDoesntHave('supplier.businessConnections', function ($connQ) use ($orgIds) {
                        $connQ->where('status', true)
                            ->whereIn('organisation_id', $orgIds)
                            ->whereHas('abls', fn ($ablQ) => $ablQ->where('is_active', true));
                    })->orWhereHas('abls', function ($ablQ) use ($org) {
                        $ablQ->where('is_active', true)
                            ->whereHas('assignments', function ($asQ) use ($org) {
                                $asQ->where('organisation_id', $org->id);
                            });
                    });
                });
            }
        }

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'products_total' => (clone $base)->count(),
                'products_active' => (clone $base)->where('status', true)->count(),
                'products_inactive' => (clone $base)->where('status', false)->count(),
            ],
            'admin' => [
                'name' => $admin->name,
                'email' => $admin->email,
            ],
        ]);
    }
}

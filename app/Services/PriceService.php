<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Organisation;
use App\Models\Product;
use Illuminate\Support\Facades\DB;

class PriceService
{
    /**
     * Resolve the effective price and VAT for a product based on organization contracts.
     * 
     * Matches the logic in the main caternet app.
     */
    public function resolvePrice(Organisation $organisation, Product $product): ?array
    {
        // 1. Find the connection (Direct or Consortium)
        $connection = DB::table('supplier_business_connections')
            ->where('supplier_id', $product->supplier_id)
            ->where(function ($q) use ($organisation) {
                $q->where('organisation_id', $organisation->id);
                if ($organisation->parent_id) {
                    $q->orWhere('organisation_id', $organisation->parent_id);
                }
            })
            ->where('status', true)
            ->first();

        if (!$connection) {
            return null;
        }

        // 2. Resolve Price & VAT from Assigned ABLs
        $activeAblIds = DB::table('approved_buying_lists')
            ->where('connection_id', $connection->id)
            ->where('is_active', true)
            ->pluck('id');

        if ($activeAblIds->isNotEmpty()) {
            $bestPriceData = DB::table('abl_assignments')
                ->join('abl_products', 'abl_assignments.abl_id', '=', 'abl_products.abl_id')
                ->whereIn('abl_assignments.abl_id', $activeAblIds)
                ->where('abl_assignments.organisation_id', $organisation->id)
                ->where('abl_products.product_id', $product->id)
                ->select('abl_products.price', 'abl_products.vat_rate')
                ->orderBy('abl_products.price', 'asc')
                ->first();

            if ($bestPriceData) {
                return [
                    'price' => (float) $bestPriceData->price,
                    'vat_rate' => (float) ($bestPriceData->vat_rate ?? $product->vat_rate ?? 0),
                ];
            }
            
            // If ABLs exist but product is not in any of them, return null (fail-closed)
            return null;
        }

        // 3. Fallback to Standard Contract Price if no ABLs exist
        $contractPriceData = DB::table('supplier_contract_products')
            ->join('supplier_contracts', 'supplier_contract_products.contract_id', '=', 'supplier_contracts.id')
            ->where('supplier_contracts.connection_id', $connection->id)
            ->where('supplier_contracts.status', true)
            ->where('supplier_contract_products.product_id', $product->id)
            ->where('supplier_contract_products.is_approved', true)
            ->where(function ($q) {
                $q->whereNull('supplier_contracts.start_date')->orWhere('supplier_contracts.start_date', '<=', now());
            })
            ->where(function ($q) {
                $q->whereNull('supplier_contracts.end_date')->orWhere('supplier_contracts.end_date', '>=', now());
            })
            ->select('supplier_contract_products.contract_price', 'supplier_contract_products.vat_rate')
            ->orderBy('supplier_contract_products.contract_price', 'asc')
            ->first();

        if (!$contractPriceData) {
            return null;
        }

        return [
            'price' => (float) $contractPriceData->contract_price,
            'vat_rate' => (float) ($contractPriceData->vat_rate ?? $product->vat_rate ?? 0),
        ];
    }
}

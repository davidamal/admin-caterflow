<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Product extends Model
{
    use HasFactory;
    protected $fillable = [
        'supplier_id',
        'product_code',
        'supplier_category',
        'supplier_description',
        'ingredients',
        'pack_size',
        'global_product_name',
        'brand',
        'origin',
        'split_point',
        'is_estimated',
        'delivery_temperature',
        'vat_rate',
        'price',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'is_estimated' => 'boolean',
            'status' => 'boolean',
            'vat_rate' => 'decimal:2',
            'price' => 'decimal:2',
        ];
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function nutritionalInfo(): HasOne
    {
        // Notice it references the main-app model, so we must ensure these models exist
        // we'll assume they exist or we'll create them or point to the same DB but not use them directly here if not needed
        return $this->hasOne(ProductNutritionalInfo::class);
    }

    public function contractProducts(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(SupplierContractProduct::class);
    }

    public function abls(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(ApprovedBuyingList::class, 'abl_products', 'product_id', 'abl_id');
    }

    public function allergens(): HasOne
    {
        return $this->hasOne(ProductAllergen::class);
    }
}

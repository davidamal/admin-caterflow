<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SupplierContractProduct extends Model
{
    use HasFactory;

    protected $fillable = [
        'contract_id',
        'product_id',
        'upload_id',
        'contract_price',
        'vat_rate',
        'is_approved',
        'custom_product_code',
    ];

    protected function casts(): array
    {
        return [
            'contract_price' => 'decimal:2',
            'vat_rate' => 'decimal:2',
            'is_approved' => 'boolean',
        ];
    }

    public function upload(): BelongsTo
    {
        return $this->belongsTo(SupplierContractUpload::class, 'upload_id');
    }

    public function contract(): BelongsTo
    {
        return $this->belongsTo(SupplierContract::class, 'contract_id');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}

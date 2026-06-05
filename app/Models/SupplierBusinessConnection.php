<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SupplierBusinessConnection extends Model
{
    use HasFactory;

    protected $fillable = [
        'supplier_id',
        'organisation_id',
        'transmission_method',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'status' => 'boolean',
        ];
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function organisation(): BelongsTo
    {
        return $this->belongsTo(Organisation::class);
    }

    public function contracts(): HasMany
    {
        return $this->hasMany(SupplierContract::class, 'connection_id');
    }

    public function abls(): HasMany
    {
        return $this->hasMany(ApprovedBuyingList::class, 'connection_id');
    }
}

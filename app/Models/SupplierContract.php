<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SupplierContract extends Model
{
    use HasFactory;

    protected $fillable = [
        'connection_id',
        'name',
        'start_date',
        'end_date',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'status' => 'boolean',
            'start_date' => 'date',
            'end_date' => 'date',
        ];
    }

    public function connection(): BelongsTo
    {
        return $this->belongsTo(SupplierBusinessConnection::class, 'connection_id');
    }

    public function uploads(): HasMany
    {
        return $this->hasMany(SupplierContractUpload::class, 'contract_id');
    }

    public function contractProducts(): HasMany
    {
        return $this->hasMany(SupplierContractProduct::class, 'contract_id');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SupplierContractUpload extends Model
{
    protected $fillable = [
        'contract_id',
        'supplier_id',
        'filename',
        'status',
        'approved_at',
        'approved_by',
    ];

    protected $casts = [
        'approved_at' => 'datetime',
    ];

    public function contract()
    {
        return $this->belongsTo(SupplierContract::class);
    }

    public function supplier()
    {
        return $this->belongsTo(Supplier::class);
    }

    public function approvedBy()
    {
        return $this->belongsTo(Admin::class, 'approved_by');
    }

    public function products()
    {
        return $this->hasMany(SupplierContractProduct::class, 'upload_id');
    }
}

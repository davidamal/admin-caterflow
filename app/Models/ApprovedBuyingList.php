<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ApprovedBuyingList extends Model
{
    protected $fillable = [
        'connection_id',
        'name',
        'is_active',
    ];

    public function connection()
    {
        return $this->belongsTo(SupplierBusinessConnection::class, 'connection_id');
    }

    public function products()
    {
        return $this->belongsToMany(Product::class, 'abl_products', 'abl_id', 'product_id');
    }

    public function assignments()
    {
        return $this->belongsToMany(Organisation::class, 'abl_assignments', 'approved_buying_list_id', 'organisation_id');
    }
}

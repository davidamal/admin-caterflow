<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Branding extends Model
{
    use HasFactory;

    protected $fillable = [
        'organisation_id',
        'name',
        'domain',
        'support_phone_number',
        'support_email_address',
        'dashboard_branding_message',
        'invoice_payment_terms',
        'favicon_image',
        'brand_logo_image',
        'dashboard_logo_image',
    ];

    public function organisation(): BelongsTo
    {
        return $this->belongsTo(Organisation::class);
    }
}

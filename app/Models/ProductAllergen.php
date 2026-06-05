<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductAllergen extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'product_id',
        'celery', 'crustaceans', 'eggs', 'fish', 'lupin', 'milk', 'molluscs', 'mustard', 'peanuts', 'sesame_seeds', 'soybeans', 'sulphur_dioxide_and_sulphites',
        'cereals_containing_gluten', 'barley', 'oats', 'rye', 'wheat',
        'nuts', 'almonds', 'brazil_nuts', 'cashews', 'hazelnuts', 'macadamia', 'pecans', 'pistachios', 'walnuts'
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}

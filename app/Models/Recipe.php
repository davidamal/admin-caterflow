<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Recipe extends Model
{
    protected $fillable = [
        'organisation_id',
        'name',
        'menu_name',
        'description',
        'servings',
        'servings_unit',
        'shelf_life_days',
        'is_new',
        'is_batch',
        'is_published',
        'portion_weight',
        'preparation_instructions',
        'cook_method',
        'service_spec',
        'information_tags',
    ];

    protected $casts = [
        'is_new' => 'boolean',
        'is_batch' => 'boolean',
        'is_published' => 'boolean',
        'information_tags' => 'array',
        'portion_weight' => 'decimal:2',
    ];

    public function organisation(): BelongsTo
    {
        return $this->belongsTo(Organisation::class);
    }

    public function ingredients(): HasMany
    {
        return $this->hasMany(RecipeIngredient::class);
    }
}

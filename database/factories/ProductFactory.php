<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        return [
            'product_code' => fake()->unique()->numerify('PRD-####'),
            'global_product_name' => fake()->words(3, true),
            'price' => fake()->randomFloat(2, 1, 100),
            'vat_rate' => 20.00,
            'status' => true,
            'pack_size' => '1x1',
        ];
    }
}

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::dropIfExists('product_nutritional_infos');
        Schema::dropIfExists('product_allergens');
        Schema::dropIfExists('products');

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('supplier_id')->index();
            $table->string('product_code', 100);
            $table->string('supplier_category', 150)->nullable();
            $table->text('supplier_description')->nullable();
            $table->text('ingredients')->nullable();
            $table->string('pack_size', 100)->nullable();
            $table->string('global_product_name', 255);
            $table->string('brand', 150)->nullable();
            $table->string('origin', 100)->nullable();
            $table->string('split_point', 100)->nullable();
            $table->boolean('is_estimated')->default(0);
            $table->string('delivery_temperature', 50)->nullable();
            $table->decimal('vat_rate', 5, 2)->nullable();
            $table->decimal('price', 10, 2);
            $table->string('unit')->nullable();
            $table->decimal('unit_price', 10, 2)->nullable();
            $table->string('unit_price_measure', 50)->nullable();
            $table->boolean('status')->default(1);
            $table->timestamps();

            $table->unique(['supplier_id', 'product_code']);
        });

        Schema::create('product_nutritional_infos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();

            $macros = ['kcal', 'protein', 'carbohydrate', 'sugars', 'fat', 'saturates', 'fibre', 'salt'];
            foreach ($macros as $macro)
                $table->decimal($macro, 8, 2)->nullable();

            $vitamins = ['vitamin_a', 'vitamin_c', 'vitamin_d', 'vitamin_e', 'vitamin_k', 'thiamin', 'riboflavin', 'niacin', 'vitamin_b6', 'folic_acid', 'vitamin_b12', 'biotin', 'pantothenic_acid'];
            foreach ($vitamins as $vitamin)
                $table->decimal($vitamin, 8, 2)->nullable();

            $minerals = ['potassium', 'chloride', 'calcium', 'phosphorus', 'magnesium', 'iron', 'zinc', 'copper', 'manganese', 'fluoride', 'selenium', 'chromium', 'molybdenum', 'iodine'];
            foreach ($minerals as $mineral)
                $table->decimal($mineral, 8, 2)->nullable();
        });

        Schema::create('product_allergens', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();

            $standard = ['celery', 'crustaceans', 'eggs', 'fish', 'lupin', 'milk', 'molluscs', 'mustard', 'peanuts', 'sesame_seeds', 'soybeans', 'sulphur_dioxide_and_sulphites'];
            foreach ($standard as $a)
                $table->boolean($a)->default(0);

            $gluten = ['cereals_containing_gluten', 'barley', 'oats', 'rye', 'wheat'];
            foreach ($gluten as $a)
                $table->boolean($a)->default(0);

            $nuts = ['nuts', 'almonds', 'brazil_nuts', 'cashews', 'hazelnuts', 'macadamia', 'pecans', 'pistachios', 'walnuts'];
            foreach ($nuts as $a)
                $table->boolean($a)->default(0);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_allergens');
        Schema::dropIfExists('product_nutritional_infos');
        Schema::dropIfExists('products');
    }
};

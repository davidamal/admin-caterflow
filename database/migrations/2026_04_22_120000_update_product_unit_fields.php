<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $col) {
            if (!Schema::hasColumn('products', 'pack_quantity')) {
                $col->decimal('pack_quantity', 10, 2)->nullable()->after('pack_size');
            }
            if (!Schema::hasColumn('products', 'pack_unit')) {
                $col->string('pack_unit', 20)->nullable()->after('pack_quantity');
            }
            if (!Schema::hasColumn('products', 'weight_per_each')) {
                $col->decimal('weight_per_each', 10, 2)->nullable()->comment('Weight in grams per individual item if unit is each');
            }
        });

        Schema::table('product_nutritional_infos', function (Blueprint $col) {
            if (!Schema::hasColumn('product_nutritional_infos', 'base_quantity')) {
                $col->decimal('base_quantity', 10, 2)->default(100.00)->after('product_id');
            }
            if (!Schema::hasColumn('product_nutritional_infos', 'base_unit')) {
                $col->string('base_unit', 20)->default('g')->after('base_quantity');
            }
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $col) {
            $col->dropColumn(['pack_quantity', 'pack_unit', 'weight_per_each']);
        });

        Schema::table('product_nutritional_infos', function (Blueprint $col) {
            $col->dropColumn(['base_quantity', 'base_unit']);
        });
    }
};

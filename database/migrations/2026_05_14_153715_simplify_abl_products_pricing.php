<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (Schema::hasColumn('abl_products', 'override_price')) {
            Schema::table('abl_products', function (Blueprint $table) {
                $table->renameColumn('override_price', 'price');
            });
        }

        if (Schema::hasColumn('abl_products', 'override_vat_rate')) {
            Schema::table('abl_products', function (Blueprint $table) {
                $table->renameColumn('override_vat_rate', 'vat_rate');
            });
        }

        // Seed existing NULLs with 0 so we can make it NOT NULL
        DB::table('abl_products')->whereNull('price')->update(['price' => 0]);
        DB::table('abl_products')->whereNull('vat_rate')->update(['vat_rate' => 0]);

        Schema::table('abl_products', function (Blueprint $table) {
            $table->decimal('price', 10, 2)->default(0)->nullable(false)->change();
            $table->decimal('vat_rate', 5, 2)->default(0)->nullable(false)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('abl_products', function (Blueprint $table) {
            $table->decimal('price', 10, 2)->nullable()->change();
            $table->decimal('vat_rate', 5, 2)->nullable()->change();
            if (Schema::hasColumn('abl_products', 'price')) {
                $table->renameColumn('price', 'override_price');
            }
            if (Schema::hasColumn('abl_products', 'vat_rate')) {
                $table->renameColumn('vat_rate', 'override_vat_rate');
            }
        });
    }
};

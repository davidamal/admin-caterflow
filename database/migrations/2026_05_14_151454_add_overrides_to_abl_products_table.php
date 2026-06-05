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
        Schema::table('abl_products', function (Blueprint $table) {
            $table->decimal('override_price', 10, 2)->nullable()->after('product_id');
            $table->decimal('override_vat_rate', 5, 2)->nullable()->after('override_price');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('abl_products', function (Blueprint $table) {
            $table->dropColumn(['override_price', 'override_vat_rate']);
        });
    }
};

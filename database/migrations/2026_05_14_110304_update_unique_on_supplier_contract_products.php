<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('supplier_contract_products', function (Blueprint $table) {
            $table->dropUnique('contract_product_unique');
            $table->unique(['contract_id', 'product_id', 'upload_id'], 'contract_product_upload_unique');
        });
    }

    public function down(): void
    {
        Schema::table('supplier_contract_products', function (Blueprint $table) {
            $table->dropUnique('contract_product_upload_unique');
            $table->unique(['contract_id', 'product_id'], 'contract_product_unique');
        });
    }
};

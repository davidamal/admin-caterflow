<?php

declare(strict_types=1);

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
        Schema::create('supplier_contract_products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contract_id')->constrained('supplier_contracts')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->decimal('contract_price', 10, 2);
            $table->decimal('vat_rate', 5, 2)->nullable();
            $table->string('custom_product_code', 100)->nullable();
            $table->timestamps();

            $table->unique(['contract_id', 'product_id'], 'contract_product_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('supplier_contract_products');
    }
};

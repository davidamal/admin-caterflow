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
        Schema::table('supplier_contract_products', function (Blueprint $table) {
            $table->foreignId('upload_id')->nullable()->after('product_id')->constrained('supplier_contract_uploads')->nullOnDelete();
            $table->boolean('is_approved')->default(false)->after('vat_rate');
            $table->index(['contract_id', 'is_approved']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('supplier_contract_products', function (Blueprint $table) {
            $table->dropForeign(['upload_id']);
            $table->dropColumn(['upload_id', 'is_approved']);
        });
    }
};

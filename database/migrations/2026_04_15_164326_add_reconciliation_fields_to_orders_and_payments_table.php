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
        Schema::table('orders', function (Blueprint $table) {
            $table->boolean('is_reconciled')->default(false)->after('total_amount');
            $table->unsignedBigInteger('reconciled_from_id')->nullable()->after('is_reconciled');
        });

        Schema::table('order_payments', function (Blueprint $table) {
            $table->boolean('is_reconciled')->default(false)->after('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('order_payments', function (Blueprint $table) {
            $table->dropColumn('is_reconciled');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['is_reconciled', 'reconciled_from_id']);
        });
    }
};

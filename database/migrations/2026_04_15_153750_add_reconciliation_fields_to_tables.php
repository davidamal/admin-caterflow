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
        Schema::table('order_items', function (Blueprint $table) {
            $table->decimal('delivered_quantity', 15, 2)->nullable()->after('quantity');
            $table->unsignedBigInteger('reconciled_from_id')->nullable()->after('delivered_quantity');
        });

        Schema::table('sub_orders', function (Blueprint $table) {
            $table->boolean('is_reconciled')->default(false)->after('carrier');
            $table->unsignedBigInteger('reconciled_from_id')->nullable()->after('is_reconciled');
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->boolean('is_reconciled')->default(false)->after('invoice_date');
            $table->unsignedBigInteger('reconciled_from_id')->nullable()->after('is_reconciled');
            $table->text('reconciliation_notes')->nullable()->after('reconciled_from_id');
        });

        Schema::create('reconciliation_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sub_order_id')->constrained()->onDelete('cascade');
            $table->foreignId('supplier_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->decimal('previous_amount', 15, 2);
            $table->decimal('new_amount', 15, 2)->nullable();
            $table->text('reason_note');
            $table->enum('status', ['pending', 'under_review', 'rejected', 'accepted'])->default('pending');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->dropColumn(['is_reconciled', 'reconciled_from_id', 'reconciliation_notes']);
        });

        Schema::table('sub_orders', function (Blueprint $table) {
            $table->dropColumn(['is_reconciled', 'reconciled_from_id']);
        });

        Schema::table('order_items', function (Blueprint $table) {
            $table->dropColumn(['delivered_quantity', 'reconciled_from_id']);
        });
    }
};

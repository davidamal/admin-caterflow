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
        Schema::create('brandings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organisation_id')->constrained()->onDelete('cascade');
            $table->string('name')->nullable();
            $table->string('domain')->nullable();
            $table->string('support_phone_number')->nullable();
            $table->string('support_email_address')->nullable();
            $table->longText('dashboard_branding_message')->nullable();
            $table->text('invoice_payment_terms')->nullable();
            $table->string('favicon_image')->nullable();
            $table->string('brand_logo_image')->nullable();
            $table->string('dashboard_logo_image')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('brandings');
    }
};

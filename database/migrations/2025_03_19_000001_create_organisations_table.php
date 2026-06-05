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
        Schema::create('organisations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_id')->nullable()->constrained('organisations')->nullOnDelete();
            $table->string('name');
            $table->string('type')->default('unit'); // organisation, sector, unit
            $table->string('org_id_number')->nullable();
            $table->string('global_prefix')->nullable();
            $table->string('local_prefix')->nullable();
            $table->string('login_suffix')->nullable();
            $table->boolean('vat_registered')->default(false);
            $table->string('vat_number')->nullable();
            $table->string('registration_number')->nullable();
            $table->string('till_unit_id')->nullable();
            $table->string('email')->nullable();
            $table->string('web_address')->nullable();
            $table->string('office_number')->nullable();
            $table->string('fax_number')->nullable();
            $table->string('address_line_1')->nullable();
            $table->string('address_line_2')->nullable();
            $table->string('town_city')->nullable();
            $table->string('county')->nullable();
            $table->string('postcode')->nullable();
            $table->string('country')->nullable();
            $table->string('global_location_number')->nullable();
            $table->boolean('delivery_address_same')->default(true);
            $table->boolean('billing_address_same')->default(true);
            $table->boolean('is_archived')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('organisations');
    }
};

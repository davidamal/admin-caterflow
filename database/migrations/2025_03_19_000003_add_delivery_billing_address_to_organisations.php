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
        Schema::table('organisations', function (Blueprint $table) {
            $table->string('delivery_address_line_1')->nullable()->after('billing_address_same');
            $table->string('delivery_address_line_2')->nullable()->after('delivery_address_line_1');
            $table->string('delivery_town_city')->nullable()->after('delivery_address_line_2');
            $table->string('delivery_county')->nullable()->after('delivery_town_city');
            $table->string('delivery_postcode')->nullable()->after('delivery_county');
            $table->string('delivery_country')->nullable()->after('delivery_postcode');
            $table->string('billing_address_line_1')->nullable()->after('delivery_country');
            $table->string('billing_address_line_2')->nullable()->after('billing_address_line_1');
            $table->string('billing_town_city')->nullable()->after('billing_address_line_2');
            $table->string('billing_county')->nullable()->after('billing_town_city');
            $table->string('billing_postcode')->nullable()->after('billing_county');
            $table->string('billing_country')->nullable()->after('billing_postcode');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('organisations', function (Blueprint $table) {
            $table->dropColumn([
                'delivery_address_line_1',
                'delivery_address_line_2',
                'delivery_town_city',
                'delivery_county',
                'delivery_postcode',
                'delivery_country',
                'billing_address_line_1',
                'billing_address_line_2',
                'billing_town_city',
                'billing_county',
                'billing_postcode',
                'billing_country',
            ]);
        });
    }
};

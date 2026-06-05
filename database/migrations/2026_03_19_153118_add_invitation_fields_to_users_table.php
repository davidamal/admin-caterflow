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
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('mobile_user')->default(false)->after('organisation_id');
            $table->foreignId('pa_authoriser_id')->nullable()->after('mobile_user')->constrained('users')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['pa_authoriser_id']);
            $table->dropColumn(['mobile_user', 'pa_authoriser_id']);
        });
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Migrate existing name data to first_name/last_name before dropping
        $users = DB::table('users')
            ->whereNull('first_name')
            ->whereNotNull('name')
            ->get(['id', 'name']);

        foreach ($users as $user) {
            $parts = explode(' ', (string) $user->name, 2);
            DB::table('users')->where('id', $user->id)->update([
                'first_name' => $parts[0] ?: $user->name,
                'last_name' => $parts[1] ?? null,
            ]);
        }

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('name')->nullable()->after('id');
        });

        // Restore name from first_name + last_name
        DB::table('users')->get(['id', 'first_name', 'last_name'])->each(function ($user) {
            $name = trim(($user->first_name ?? '').' '.($user->last_name ?? ''));
            if ($name === '') {
                $name = null;
            }
            DB::table('users')->where('id', $user->id)->update(['name' => $name]);
        });

    }
};

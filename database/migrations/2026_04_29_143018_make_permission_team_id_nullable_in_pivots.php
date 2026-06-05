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
        $tableNames = config('permission.table_names');
        $columnNames = config('permission.column_names');
        $teamKey = $columnNames['team_foreign_key'];

        Schema::table($tableNames['model_has_permissions'], function (Blueprint $table) use ($teamKey) {
            $table->dropPrimary('model_has_permissions_permission_model_type_primary');
            $table->unsignedBigInteger($teamKey)->nullable()->change();
            $table->unique([$teamKey, 'permission_id', 'model_id', 'model_type'], 'model_has_permissions_permission_model_type_primary');
        });

        Schema::table($tableNames['model_has_roles'], function (Blueprint $table) use ($teamKey) {
            $table->dropPrimary('model_has_roles_role_model_type_primary');
            $table->unsignedBigInteger($teamKey)->nullable()->change();
            $table->unique([$teamKey, 'role_id', 'model_id', 'model_type'], 'model_has_roles_role_model_type_primary');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Reverse is tricky due to primary key constraints, but for now we keep it nullable
    }
};

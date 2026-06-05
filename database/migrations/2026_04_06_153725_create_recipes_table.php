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
        Schema::create('recipes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organisation_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('menu_name')->nullable();
            $table->text('description')->nullable();
            $table->integer('servings')->default(1);
            $table->string('servings_unit')->default('portions');
            $table->integer('shelf_life_days')->nullable();
            $table->boolean('is_new')->default(false);
            $table->boolean('is_batch')->default(false);
            $table->boolean('is_published')->default(false);
            $table->decimal('portion_weight', 10, 2)->nullable();
            $table->text('preparation_instructions')->nullable();
            $table->text('cook_method')->nullable();
            $table->text('service_spec')->nullable();
            $table->json('information_tags')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recipes');
    }
};

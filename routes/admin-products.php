<?php

declare(strict_types=1);

use App\Http\Controllers\AdminProductController;
use App\Http\Controllers\FatSecretController;
use Illuminate\Support\Facades\Route;

Route::middleware(['admin.auth', 'admin.org'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('fatsecret-search', [FatSecretController::class, 'search'])->name('fatsecret.search');
    Route::get('fatsecret-food', [FatSecretController::class, 'food'])->name('fatsecret.food');
    Route::get('categories/search', [AdminProductController::class, 'searchCategories'])->name('categories.search');
    Route::resource('products', AdminProductController::class)->except(['show']);
});

<?php

declare(strict_types=1);

use App\Http\Controllers\AdminBusinessController;
use Illuminate\Support\Facades\Route;

Route::middleware(['admin.auth', 'admin.super'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('business', [AdminBusinessController::class, 'index'])->name('business.index');
    Route::get('business/create', [AdminBusinessController::class, 'create'])->name('business.create');
    Route::post('business', [AdminBusinessController::class, 'store'])->name('business.store');
    Route::get('business/{organisation}', [AdminBusinessController::class, 'show'])->name('business.show');
});

<?php

declare(strict_types=1);

use App\Http\Controllers\AdminCaternetController;
use Illuminate\Support\Facades\Route;

Route::middleware(['admin.auth', 'admin.super'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('caternet', [AdminCaternetController::class, 'index'])->name('caternet.index');
});

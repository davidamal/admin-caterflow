<?php

declare(strict_types=1);

use App\Http\Controllers\AdminSupplierController;
use Illuminate\Support\Facades\Route;

Route::middleware(['admin.auth', 'admin.super'])->prefix('admin')->name('admin.')->group(function () {
    Route::resource('suppliers', AdminSupplierController::class)->except(['show']);
});

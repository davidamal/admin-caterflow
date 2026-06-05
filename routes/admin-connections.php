<?php

declare(strict_types=1);

use App\Http\Controllers\SupplierConnectionController;
use Illuminate\Support\Facades\Route;

Route::middleware(['admin.auth', 'admin.org'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('connections', [SupplierConnectionController::class, 'index'])->name('connections.index');
    Route::get('connections/create', [SupplierConnectionController::class, 'create'])->name('connections.create');
    Route::post('connections', [SupplierConnectionController::class, 'store'])->name('connections.store');
    Route::get('connections/{connection}/edit', [SupplierConnectionController::class, 'edit'])->name('connections.edit');
    Route::get('connections/{connection}', [SupplierConnectionController::class, 'show'])->name('connections.show');
    Route::put('connections/{connection}', [SupplierConnectionController::class, 'update'])->name('connections.update');
    Route::delete('connections/{connection}', [SupplierConnectionController::class, 'destroy'])->name('connections.destroy');
    Route::post('connections/{connection}/contracts', [SupplierConnectionController::class, 'storeContract'])->name('connections.contracts.store');
});


<?php

declare(strict_types=1);

use App\Http\Controllers\ABLController;
use Illuminate\Support\Facades\Route;

Route::middleware(['admin.auth', 'admin.org'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('buying-lists', [ABLController::class, 'index'])->name('buying-lists.index');
    Route::get('buying-lists/create', [ABLController::class, 'create'])->name('buying-lists.create');
    Route::post('buying-lists', [ABLController::class, 'store'])->name('buying-lists.store');
    Route::get('buying-lists/{abl}/edit', [ABLController::class, 'edit'])->name('buying-lists.edit');
    Route::put('buying-lists/{abl}', [ABLController::class, 'update'])->name('buying-lists.update');
    Route::delete('buying-lists/{abl}', [ABLController::class, 'destroy'])->name('buying-lists.destroy');
    Route::get('buying-lists/{abl}/assignments', [ABLController::class, 'assignments'])->name('buying-lists.assignments');
    Route::put('buying-lists/{abl}/assignments', [ABLController::class, 'updateAssignments'])->name('buying-lists.assignments.update');
});

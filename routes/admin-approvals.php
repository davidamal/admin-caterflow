<?php

use App\Http\Controllers\ApprovalController;
use Illuminate\Support\Facades\Route;

Route::middleware(['admin.auth', 'admin.org'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('approvals', [ApprovalController::class, 'index'])->name('approvals.index');
    Route::get('approvals/{upload}', [ApprovalController::class, 'show'])->name('approvals.show');
    Route::post('approvals/{upload}/approve', [ApprovalController::class, 'approve'])->name('approvals.approve');
    Route::post('approvals/{upload}/reject', [ApprovalController::class, 'reject'])->name('approvals.reject');
});

<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;

Route::redirect('/', '/admin/login')->name('home');
// Route::redirect('/register', '/admin/register')->name('register.redirect');

/*
| Legacy URLs: Fortify auth was moved from /supplier to /admin. Keep redirects so old
| bookmarks and hard-coded links (e.g. :8002/supplier/login) still work.
*/
Route::redirect('/supplier', '/admin/login');
Route::get('/supplier/{path}', function (string $path) {
    return redirect('/admin/' . $path);
})->where('path', '.*');

require __DIR__ . '/settings.php';
require __DIR__ . '/admin-products.php';
require __DIR__ . '/admin-suppliers.php';
require __DIR__ . '/admin-business.php';
require __DIR__ . '/admin-connections.php';
require __DIR__ . '/admin-buying-lists.php';
require base_path('routes/admin-approvals.php');

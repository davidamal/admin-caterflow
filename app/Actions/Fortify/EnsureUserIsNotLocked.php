<?php

declare(strict_types=1);

namespace App\Actions\Fortify;

use App\Models\Admin;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Fortify;

class EnsureUserIsNotLocked
{
    /**
     * Reject locked buyer users or inactive admins after authentication.
     *
     * @param  \Closure(Request): mixed  $next
     * @return mixed
     *
     * @throws ValidationException
     */
    public function handle(Request $request, $next)
    {
        $user = $request->user();

        if ($user instanceof User && $user->locked) {
            auth()->logout();

            if ($request->hasSession()) {
                $request->session()->invalidate();
                $request->session()->regenerateToken();
            }

            throw ValidationException::withMessages([
                Fortify::username() => ['Your account has been locked. Please contact an administrator.'],
            ]);
        }

        if ($user instanceof Admin && ! $user->status) {
            auth()->guard('admins')->logout();

            if ($request->hasSession()) {
                $request->session()->invalidate();
                $request->session()->regenerateToken();
            }

            throw ValidationException::withMessages([
                Fortify::username() => ['Your admin account is inactive. Please contact support.'],
            ]);
        }

        return $next($request);
    }
}

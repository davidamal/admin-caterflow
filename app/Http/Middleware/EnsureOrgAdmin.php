<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\Admin;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureOrgAdmin
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        /** @var Admin|null $user */
        $user = Auth::guard('admins')->user();

        if (! $user || ! $user->isOrgAdmin()) {
            abort(403, 'Unauthorized. Org Admin access required.');
        }

        if (! $user->organisation_id) {
            abort(403, 'Unauthorized. Admin not assigned to an organisation.');
        }

        return $next($request);
    }
}

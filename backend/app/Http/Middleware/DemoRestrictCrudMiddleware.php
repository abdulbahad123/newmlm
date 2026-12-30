<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class DemoRestrictCrudMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        if (in_array(strtoupper($request->method()), ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
            $path = strtolower(ltrim($request->path(), '/'));
            $allowed = [
                'api/auth',
                'api/login',
                'api/demo-login',
                'api/admin/login',
                'api/logout',
                'api/register',
                'api/refresh',
                'api/forgot-password',
                'api/reset-password',
                'sanctum/csrf-cookie',
                'login',
                'demo-login',
                'admin/login',
                'logout',
            ];

            foreach ($allowed as $allowPath) {
                if ($path === $allowPath || str_starts_with($path, $allowPath . '/')) {
                    return $next($request);
                }
            }

            return response()->json([
                'status'          => 'error',
                'demo_restricted' => true,
                'message'         => 'This actions are not allowed in DEMO Software',
            ], 403);
        }

        return $next($request);
    }
}

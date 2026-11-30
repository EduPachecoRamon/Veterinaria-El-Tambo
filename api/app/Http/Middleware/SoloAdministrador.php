<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SoloAdministrador
{
    public static function autorizado(mixed $uid): bool
    {
        $ids = array_filter(array_map('trim', explode(',', (string) config('services.clinica.admin_uids', ''))));
        return is_string($uid) && $uid !== '' && in_array($uid, $ids, true);
    }

    public function handle(Request $request, Closure $next): Response
    {
        if (!self::autorizado($request->attributes->get('firebase_uid'))) {
            return response()->json(['code' => 'ADMIN_FORBIDDEN', 'message' => 'No tienes permisos de administración.'], 403);
        }

        return $next($request);
    }
}

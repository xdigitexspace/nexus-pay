<?php
namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Throwable;

class JwtAuth {
    public function handle(Request $request, Closure $next) {
        $token = $request->bearerToken();
        if (!$token) {
            return response()->json(['error' => 'UNAUTHORIZED', 'message' => 'No token provided'], 401);
        }
        try {
            $payload = JWT::decode($token, new Key(config('app.key'), 'HS256'));
            $user = User::find($payload->sub);
            if (!$user || !$user->is_active) {
                return response()->json(['error' => 'UNAUTHORIZED', 'message' => 'Invalid token'], 401);
            }
            $request->setUserResolver(fn() => $user);
        } catch (Throwable $e) {
            return response()->json(['error' => 'UNAUTHORIZED', 'message' => 'Invalid or expired token'], 401);
        }
        return $next($request);
    }
}

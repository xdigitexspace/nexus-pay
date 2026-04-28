<?php
namespace App\Http\Middleware;

use App\Models\ApiKey;
use Closure;
use Illuminate\Http\Request;

class ApiKeyAuth {
    public function handle(Request $request, Closure $next) {
        $key = $request->header('X-API-Key') ?? $request->query('api_key');
        if (!$key) {
            return response()->json(['error' => 'UNAUTHORIZED', 'message' => 'API key required'], 401);
        }

        $publicKey = null;
        // Support "pk_xxx:sk_xxx" format
        if (str_contains($key, ':')) {
            [$publicKey, $secret] = explode(':', $key, 2);
            $hash = hash('sha256', $secret);
            $apiKey = ApiKey::where('public_key', $publicKey)
                           ->where('secret_key_hash', $hash)
                           ->where('is_active', true)
                           ->first();
        } else {
            // Bare secret key
            $hash = hash('sha256', $key);
            $apiKey = ApiKey::where('secret_key_hash', $hash)->where('is_active', true)->first();
        }

        if (!$apiKey) {
            return response()->json(['error' => 'INVALID_API_KEY', 'message' => 'Invalid or revoked API key'], 401);
        }

        $apiKey->update(['last_used_at' => now()]);
        $request->apiUser = $apiKey->user;

        return $next($request);
    }
}

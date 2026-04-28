<?php
namespace App\Http\Controllers;

use App\Models\ApiKey;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ApiKeyController extends Controller {

    private function keyResponse(ApiKey $k, ?string $secret = null): array {
        $data = [
            'id'         => $k->id,
            'keyName'    => $k->key_name,
            'publicKey'  => $k->public_key,
            'isActive'   => $k->is_active,
            'lastUsedAt' => $k->last_used_at,
            'createdAt'  => $k->created_at,
        ];
        if ($secret) $data['secretKey'] = $secret;
        return $data;
    }

    public function index(Request $request) {
        $keys = ApiKey::where('user_id', $request->user()->id)->where('is_active', true)->get();
        return response()->json($keys->map(fn($k) => $this->keyResponse($k)));
    }

    public function store(Request $request) {
        $data = $request->validate(['keyName' => 'required|string|max:100']);

        $publicKey = 'pk_' . Str::random(32);
        $secret    = 'sk_' . Str::random(48);

        $key = ApiKey::create([
            'user_id'         => $request->user()->id,
            'key_name'        => $data['keyName'],
            'public_key'      => $publicKey,
            'secret_key_hash' => hash('sha256', $secret),
        ]);

        return response()->json($this->keyResponse($key, $secret), 201);
    }

    public function destroy(Request $request, int $id) {
        ApiKey::where('id', $id)->where('user_id', $request->user()->id)->update(['is_active' => false]);
        return response()->json(['message' => 'API key revoked']);
    }
}

<?php
namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthController extends Controller {
    private function makeToken(User $user): string {
        $payload = [
            'sub' => $user->id,
            'iat' => time(),
            'exp' => time() + 86400 * 7, // 7 days
        ];
        return JWT::encode($payload, config('app.key'), 'HS256');
    }

    private function userResponse(User $user): array {
        return [
            'id'           => $user->id,
            'email'        => $user->email,
            'businessName' => $user->business_name,
            'isActive'     => $user->is_active,
            'mode'         => $user->effectiveMode(),
            'createdAt'    => $user->created_at,
        ];
    }

    public function register(Request $request) {
        $data = $request->validate([
            'email'        => 'required|email|unique:users',
            'password'     => 'required|min:8',
            'businessName' => 'required|string|max:255',
        ]);

        $user = User::create([
            'email'         => $data['email'],
            'password'      => $data['password'],
            'business_name' => $data['businessName'],
        ]);

        return response()->json([
            'token' => $this->makeToken($user),
            'user'  => $this->userResponse($user),
        ], 201);
    }

    public function login(Request $request) {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json(['error' => 'INVALID_CREDENTIALS', 'message' => 'Invalid email or password'], 401);
        }

        return response()->json([
            'token' => $this->makeToken($user),
            'user'  => $this->userResponse($user),
        ]);
    }

    public function me(Request $request) {
        return response()->json($this->userResponse($request->user()));
    }

    public function logout() {
        return response()->json(['message' => 'Logged out successfully']);
    }
}

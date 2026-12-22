<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CryptoWallet;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'sponsor_id' => ['nullable', 'string', 'max:20'],
            'first_name' => ['required', 'string', 'max:80'],
            'last_name' => ['required', 'string', 'max:80'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'mobile' => ['nullable', 'string', 'max:30'],
            'password' => [
                'required',
                'confirmed',
                Password::min(8)->mixedCase()->numbers()->symbols(),
            ],
            'agree_terms' => ['accepted'],
        ]);

        $sponsor = null;
        if (!empty($validated['sponsor_id'])) {
            $sponsor = User::where('uid', $validated['sponsor_id'])
                ->orWhere('username', $validated['sponsor_id'])
                ->first();
            if (!$sponsor) {
                return response()->json([
                    'message' => 'Invalid Sponsor ID. Please check and try again.',
                    'errors' => ['sponsor_id' => ['Sponsor ID not found.']],
                ], 422);
            }
        }

        $user = DB::transaction(function () use ($validated, $sponsor) {
            do {
                $uid = (string) random_int(1000000, 9999999);
            } while (User::where('uid', $uid)->exists());

            $baseUsername = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $validated['first_name'])) . substr($uid, -4);
            $username = $baseUsername;
            $counter = 1;
            while (User::where('username', $username)->exists()) {
                $username = $baseUsername . $counter++;
            }

            $walletAddr = '0x' . bin2hex(random_bytes(20));

            $user = User::create([
                'uid' => $uid,
                'username' => $username,
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'email' => $validated['email'],
                'mobile' => $validated['mobile'] ?? null,
                'password' => Hash::make($validated['password']),
                'role' => 'user',
                'sponsor_id' => $sponsor?->id,
                'wallet_address' => $walletAddr,
                'status' => 'Inactive',
            ]);

            // Auto-provision a BEP20 Test Sandbox Wallet for the new user
            CryptoWallet::create([
                'user_id' => $user->id,
                'label' => 'BEP20 Test Wallet (Sandbox)',
                'address' => $walletAddr,
                'network' => 'BNB Smart Chain (BEP20)',
                'usdt_balance' => 1000.000000,
                'bnb_balance' => 1.000000,
                'is_connected' => true,
                'is_sandbox' => true,
            ]);

            return $user;
        });

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Account created successfully.',
            'token' => $token,
            'user' => $user->load('sponsor:id,uid,username,first_name,last_name'),
        ], 201);
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $credentials['email'])
            ->orWhere('uid', $credentials['email'])
            ->orWhere('username', $credentials['email'])
            ->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return response()->json(['message' => 'Invalid credentials.'], 401);
        }

        if ($user->status === 'Suspended') {
            return response()->json(['message' => 'Your account has been suspended. Contact support.'], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Logged in successfully.',
            'token' => $token,
            'user' => $user->load('sponsor:id,uid,username,first_name,last_name'),
        ]);
    }

    public function demoLogin(Request $request)
    {
        $role = $request->input('role', 'user') === 'admin' ? 'admin' : 'user';
        $user = $role === 'admin'
            ? User::where('role', 'admin')->first()
            : User::where('email', 'user@gmail.com')->first();

        if (!$user) {
            return response()->json(['message' => 'Demo account not seeded yet.'], 404);
        }

        $token = $user->createToken('demo_token')->plainTextToken;

        return response()->json([
            'message' => 'Demo login successful.',
            'token' => $token,
            'user' => $user->load('sponsor:id,uid,username,first_name,last_name'),
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Logged out successfully.']);
    }

    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user()->load('sponsor:id,uid,username,first_name,last_name'),
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();
        $validated = $request->validate([
            'first_name' => ['sometimes', 'string', 'max:80'],
            'last_name' => ['sometimes', 'string', 'max:80'],
            'mobile' => ['nullable', 'string', 'max:30'],
            'wallet_address' => ['nullable', 'regex:/^0x[a-fA-F0-9]{40}$/'],
        ]);

        $user->update($validated);
        return response()->json([
            'message' => 'Profile updated.',
            'user' => $user->fresh('sponsor:id,uid,username,first_name,last_name'),
        ]);
    }
}

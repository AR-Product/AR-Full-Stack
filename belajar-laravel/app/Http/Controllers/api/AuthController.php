<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // POST /register
    public function register(Request $request)
    {
        $data = $request->validate([
            'name'     => ['required','string','max:255'],
            'email'    => ['required','email','max:255','unique:users,email'],
            'password' => ['required','string','min:6','confirmed'],
        ]);

        $user = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => Hash::make($data['password']),
        ]);

        // JANGAN auto-login kalau mau balik ke halaman login

        // Jika request dari Inertia (ada header X-Inertia), balas dengan redirect
        if ($request->header('X-Inertia')) {
            return redirect('/login')->with('success', 'Registrasi berhasil. Silakan login.');
        }

        // Fallback: untuk klien non-Inertia (mis. Postman) balas JSON
        return response()->json(['user' => $user], 201);
    }

    // POST /login
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email'    => ['required','email'],
            'password' => ['required','string'],
            'remember' => ['sometimes','boolean'],
        ]);

        if (! Auth::attempt(
            ['email' => $credentials['email'], 'password' => $credentials['password']],
            $credentials['remember'] ?? false
        )) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password salah.'],
            ]);
        }

        $request->session()->regenerate();

        // Untuk Inertia: redirect (bukan JSON)
        if ($request->header('X-Inertia')) {
            return redirect()->intended('/landing');
        }

        // Fallback JSON untuk non-Inertia
        return response()->json(['user' => Auth::user()]);
    }

    // POST /logout
    public function logout(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        // Inertia → redirect
        if ($request->header('X-Inertia')) {
            return redirect('/landing');
        }

        // Fallback JSON
        return response()->json(['ok' => true]);
    }
}

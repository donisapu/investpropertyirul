<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    public function create(Request $request): Response
    {
        return Inertia::render('Auth/ForgotPassword', [
            'status' => $request->session()->get('status'),
        ]);
    }

    /** The same answer whether or not the email is registered, so the form can't be used to probe accounts. */
    public function store(Request $request): RedirectResponse
    {
        $request->validate(
            ['email' => ['required', 'email']],
            ['email.required' => 'Masukkan email Anda.', 'email.email' => 'Format email belum benar.'],
        );

        $status = Password::sendResetLink($request->only('email'));

        if ($status === Password::RESET_THROTTLED) {
            return back()->withInput($request->only('email'))
                ->withErrors(['email' => 'Tunggu sebentar sebelum meminta tautan lagi.']);
        }

        return back()->with('status', 'Jika email itu terdaftar, tautan untuk membuat kata sandi baru sudah kami kirim. Cek juga folder spam.');
    }
}

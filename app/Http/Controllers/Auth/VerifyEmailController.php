<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Support\AfterSignIn;
use Illuminate\Auth\Events\Verified;
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Symfony\Component\HttpFoundation\Response;

class VerifyEmailController extends Controller
{
    public function __invoke(EmailVerificationRequest $request): Response
    {
        $user = $request->user();

        if ($user->markEmailAsVerified()) {
            event(new Verified($user));
        }

        session()->flash('success', 'Email berhasil diverifikasi.');

        return AfterSignIn::redirect($user);
    }
}

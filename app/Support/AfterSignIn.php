<?php

namespace App\Support;

use App\Models\User;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Where a person goes once they are signed in (login, sign-up, email verification, profile).
 *
 * A member without a name and phone completes the profile first; the page they were trying to
 * open (`url.intended`, set by the auth middleware) stays in the session until then. After that
 * they go back to that page, or to the dashboard for their role.
 */
final class AfterSignIn
{
    public static function url(User $user): string
    {
        if ($user->needsProfile()) {
            return route('user.complete.profile');
        }

        return session()->pull('url.intended', $user->homeUrl());
    }

    /**
     * A full page load, not an Inertia visit: the target may be a Blade page (the admin panel),
     * which Inertia would otherwise show inside its error modal, and the session has just changed.
     * Outside Inertia this is a plain redirect.
     */
    public static function redirect(User $user): Response
    {
        return Inertia::location(self::url($user));
    }

    /** The page the visitor came from, if a sign-in was asked for on the way there. */
    public static function pendingUrl(): ?string
    {
        return session('url.intended');
    }
}

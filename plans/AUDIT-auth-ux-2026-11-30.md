# Audit UX: login & register (staging, 2026-11-30)

Reproduced with Playwright on stg.gainproperties.id. Desktop 1440 and mobile 390.
Screenshots: `.playwright-mcp/login-*.png`. A temporary QA user was used and then deleted.

## What happens

| # | Trigger | Result |
|---|---|---|
| 1 | Footer "Member Login" / "Member Register", mobile drawer "My Account" (Inertia `<Link>`) | URL stays the same. Login/register page shows inside a modal iframe over the page (screenshot `login-1`, `login-7`). |
| 2 | Submit login **inside** the modal | Chromium: blocked ("form's frame is sandboxed, allow-forms not set"), nothing happens. Browsers that let it through load the post-login page **inside the modal**, so it looks like a second page/duplicate. |
| 3 | Already logged in, click "Member Login" | The `guest` middleware redirects to the dashboard, and the dashboard HTML opens inside the modal (blank/duplicate, `login-5`). |
| 4 | Header desktop "My Account" (plain `<a>`) | Full-page login works. |
| 5 | Successful login | Always goes to `user.dashboard` / `complete-profile`. It **does not return** to the property or auction (`redirect($user->redirectTo())`, not `intended()`). The "Masuk untuk Booking/ikut lelang" flow loses its context. |
| 6 | Session expired, then Book/Bid (`router.post`) | The auth middleware returns 302 to the Blade `/login`, so the same modal appears. |
| 7 | BookingPanel "Kirim ulang email verifikasi" (`<Link>` to Blade `verification.notice`) | Same modal. |

## Root cause

The auth pages (`login`, `register`, `verify-email`, `complete-profile`, `forgot/reset-password`) are **Blade** pages using the admin template (Sneat).
When an Inertia visit (`<Link>`, `router.*`) gets a non-Inertia HTML response, Inertia shows that HTML in a sandboxed iframe modal (its fallback for an invalid response).
That is not an intended login modal. It is an error fallback.

## Other UX findings

- **Two visual styles.** Auth pages use green + boxicons (admin template); the public site uses cream/gold/ink. There is no site header/footer and no way back to the page you came from.
- **Mobile 390:**
  - "Remember Me" and "Forgot Password?" wrap onto 2 lines.
  - Dotted decoration is cut off.
  - Email is `type=text`, so the email keyboard does not appear. There is no `autocomplete` (email / current-password / new-password), so password managers and autofill are weak.
- **Copy.** English ("Welcome", "Login to your Account") while the public site is in Indonesian. "Confirmation Password" should read "Konfirmasi kata sandi".
- **Register.** There is no password rule hint (min 8) before submit. After register the chain is verify-email (Blade) then complete-profile (Blade), and the context of the original property is lost.
- **CORS errors.** boxicons font errors appear in the iframe (origin null). This is cosmetic and disappears once the modal is gone.

## Recommendation

**A. Quick fix (small, low risk).**
1. Change every `<Link>` to an auth Blade route into `<a>` (Footer, mobile drawer, BookingPanel verification).
2. `Authenticate` middleware: for an `X-Inertia` request return `Inertia::location(route('login'))`, so the browser does a full redirect instead of the modal.
3. Login: `redirect()->intended($user->redirectTo())`, so "Masuk untuk Booking/lelang" returns to the property.
4. Login/register Blade: `type=email`, `autocomplete`, Remember/Forgot layout on mobile.

**B. Full refactor (recommended, a separate phase).**
- Move Login, Register, ForgotPassword, ResetPassword, VerifyEmail and CompleteProfile to Inertia pages (`Pages/Auth/*`).
- Use one `AuthLayout` with brand tokens: mobile-first single column, logo linking back to the site, and a "Kembali ke properti" link when `intended` exists.
- Use full pages, not a modal. A modal for login on mobile is a poor UX (keyboard, scroll, back button) and would need its own state for a redirect.
- After login use `redirect()->intended()`. A target outside Inertia (admin Blade) uses `Inertia::location`.
- Register is one screen with an inline password hint. After verification it goes straight to complete-profile, then to `intended`.
- Pest tests at the HTTP seam:
  - Guest Inertia visit to a protected route returns 409 + `X-Inertia-Location`.
  - Login returns to the intended URL.
  - Auth pages render an Inertia component.

<?php

use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Auth screens are Inertia pages (full pages, never Inertia's HTML-in-a-modal fallback), and
 * signing in brings a visitor back to the property or auction they were looking at.
 */
beforeEach(function () {
    $this->withoutVite();
});

function member(array $attributes = []): User
{
    $user = User::forceCreate(array_merge([
        'name' => 'Rina', 'email' => uniqid('m').'@example.com', 'password' => bcrypt('secret-123'),
        'phone' => '081234567890', 'email_verified_at' => now(),
    ], $attributes));
    $user->roles()->attach(Role::firstOrCreate(['name' => 'user']));

    return $user;
}

function saleListingForLogin(): int
{
    $propertyId = DB::table('properties')->insertGetId([
        'property_name' => 'Kamil Villas', 'property_location' => 'Seminyak', 'bedroom' => 2, 'bathroom' => 2, 'property_type' => 'Villa',
        'land_area' => 100, 'building_area' => 80, 'created_at' => now(), 'updated_at' => now(),
    ]);

    return DB::table('property_consignments')->insertGetId([
        'property_id' => $propertyId, 'property_value' => 1, 'market_value' => 1, 'ownership' => 'SHM',
        'listing_type' => 'Freehold', 'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
    ]);
}

function inertiaHeaders(): array
{
    $version = app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request());

    return ['X-Inertia' => 'true', 'X-Inertia-Version' => (string) $version, 'X-Requested-With' => 'XMLHttpRequest'];
}

it('renders every guest auth screen as an Inertia page', function (string $uri, string $component) {
    $this->get($uri)->assertOk()->assertInertia(fn (Assert $page) => $page->component($component));
})->with([
    ['/login', 'Auth/Login'],
    ['/register', 'Auth/Register'],
    ['/forgot-password', 'Auth/ForgotPassword'],
    ['/reset-password/tok?email=rina@example.com', 'Auth/ResetPassword'],
]);

it('renders the signed-in auth screens as Inertia pages', function () {
    $this->actingAs(member(['email_verified_at' => null]))->get('/verify-email')
        ->assertInertia(fn (Assert $page) => $page->component('Auth/VerifyEmail'));
    $this->actingAs(member())->get('/confirm-password')
        ->assertInertia(fn (Assert $page) => $page->component('Auth/ConfirmPassword'));
    $this->actingAs(member(['phone' => null]))->get(route('user.complete.profile'))
        ->assertInertia(fn (Assert $page) => $page->component('Auth/CompleteProfile'));
});

it('passes the reset token and email to the reset screen', function () {
    $this->get('/reset-password/tok?email=rina@example.com')
        ->assertInertia(fn (Assert $page) => $page->where('token', 'tok')->where('email', 'rina@example.com'));
});

it('brings a visitor back to the listing they wanted to book after signing in', function () {
    $listingId = saleListingForLogin();
    $user = member();

    $this->get(route('property-for-sale.book.login', $listingId))->assertRedirect('/login');
    $this->get('/login')->assertInertia(fn (Assert $page) => $page
        ->where('back', route('property-for-sale.book.login', $listingId)));

    $this->post('/login', ['email' => $user->email, 'password' => 'secret-123'])
        ->assertRedirect(route('property-for-sale.book.login', $listingId));
});

it('reloads the whole page after an Inertia sign-in so a Blade dashboard never opens in a modal', function () {
    $admin = User::forceCreate(['name' => 'Admin', 'email' => 'admin@example.com', 'password' => bcrypt('secret-123'), 'email_verified_at' => now()]);
    $admin->roles()->attach(Role::firstOrCreate(['name' => 'admin']));

    $this->withHeaders(inertiaHeaders())
        ->post('/login', ['email' => 'admin@example.com', 'password' => 'secret-123'])
        ->assertStatus(409)
        ->assertHeader('X-Inertia-Location', route('admin.dashboard'));
});

it('answers an Inertia visit to /login with the page itself', function () {
    $this->withHeaders(inertiaHeaders())->get('/login')
        ->assertOk()
        ->assertHeader('X-Inertia', 'true')
        ->assertJsonPath('component', 'Auth/Login');
});

it('asks for the profile first, then returns to the listing', function () {
    $listingId = saleListingForLogin();
    $user = member(['name' => null, 'phone' => null]);
    $wanted = route('property-for-sale.book.login', $listingId);

    $this->withSession(['url.intended' => $wanted])
        ->post('/login', ['email' => $user->email, 'password' => 'secret-123'])
        ->assertRedirect(route('user.complete.profile'));

    $this->post(route('user.update.profile'), [
        'name' => 'Rina Sari', 'phone' => '0812 3456 7890', 'gender' => 'female', 'marital_status' => 'married',
        'birth_date' => '1990-05-01', 'mother_name' => 'Wayan',
    ])->assertRedirect($wanted);

    $user->refresh();
    expect([$user->name, $user->phone, $user->gender, $user->birth_date])
        ->toEqual(['Rina Sari', '081234567890', 'female', '1990-05-01']);
});

it('validates the profile form', function () {
    $this->actingAs(member(['phone' => null]))
        ->post(route('user.update.profile'), ['name' => '', 'phone' => 'abc', 'gender' => 'robot', 'birth_date' => now()->addDay()->toDateString()])
        ->assertSessionHasErrors(['name', 'phone', 'gender', 'birth_date']);
});

it('keeps the listing through sign-up and email verification', function () {
    Role::firstOrCreate(['name' => 'user']);
    $listingId = saleListingForLogin();
    $wanted = route('property-for-sale.book.login', $listingId);

    $this->withSession(['url.intended' => $wanted])->post('/register', [
        'email' => 'baru@example.com', 'password' => 'secret-123', 'password_confirmation' => 'secret-123',
    ])->assertRedirect(route('verification.notice'));

    $user = User::where('email', 'baru@example.com')->first();
    expect($user->hasRole('user'))->toBeTrue();

    $link = URL::temporarySignedRoute('verification.verify', now()->addHour(), ['id' => $user->id, 'hash' => sha1($user->email)]);
    $this->actingAs($user)->get($link)->assertRedirect(route('user.complete.profile'));

    $user->forceFill(['name' => 'Baru', 'phone' => '0812'])->save();
    $this->actingAs($user)->withSession(['url.intended' => $wanted])->get($link)->assertRedirect($wanted);
});

it('explains a wrong password in Indonesian', function () {
    $user = member();

    $this->post('/login', ['email' => $user->email, 'password' => 'nope'])
        ->assertSessionHasErrors(['email' => 'Email atau kata sandi salah.']);
});

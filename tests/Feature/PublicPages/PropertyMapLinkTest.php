<?php

use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

/*
 * A Google share link (maps.app.goo.gl) cannot be embedded, but it redirects to a place URL that
 * carries the pin. Admin saves and the backfill command store that place URL instead.
 */
const SHORT_LINK = 'https://maps.app.goo.gl/LYow2niMQfH93FBEA';
const PLACE_URL = 'https://www.google.com/maps/place/Lokale+Pererenan/@-8.634928,115.0930763,14z/data=!8m2!3d-8.634928!4d115.1311851';

beforeEach(function () {
    $this->admin = User::forceCreate(['name' => 'Admin', 'email' => uniqid('a').'@example.com', 'password' => 'x', 'email_verified_at' => now()]);
    $this->admin->roles()->attach(Role::firstOrCreate(['name' => 'admin']));
    $this->propertyId = DB::table('properties')->insertGetId([
        'property_name' => 'Lokale Pererenan', 'property_location' => 'Bali', 'bedroom' => 1, 'bathroom' => 1, 'property_type' => 'Villa',
        'land_area' => 100, 'building_area' => 80, 'map_url' => SHORT_LINK, 'created_at' => now(), 'updated_at' => now(),
    ]);
    Http::preventStrayRequests();
});

function propertyForm(array $overrides = []): array
{
    return array_merge([
        'property_name' => 'Lokale Pererenan', 'property_location' => 'Bali', 'bedroom' => 1, 'bathroom' => 1,
        'property_type' => 'Villa', 'land_area' => 100, 'building_area' => 80,
    ], $overrides);
}

it('stores the place URL behind a short link when an admin saves a property', function () {
    Http::fake([SHORT_LINK => Http::response('', 302, ['Location' => PLACE_URL])]);

    $this->actingAs($this->admin)
        ->post(route('admin.properties.update', $this->propertyId), propertyForm(['map_url' => SHORT_LINK]))
        ->assertSessionHasNoErrors();

    expect(DB::table('properties')->where('id', $this->propertyId)->value('map_url'))->toBe(PLACE_URL);
});

it('keeps the short link when Google does not answer', function () {
    Http::fake([SHORT_LINK => Http::response('', 500)]);

    $this->actingAs($this->admin)
        ->post(route('admin.properties.update', $this->propertyId), propertyForm(['map_url' => SHORT_LINK]))
        ->assertSessionHasNoErrors();

    expect(DB::table('properties')->where('id', $this->propertyId)->value('map_url'))->toBe(SHORT_LINK);
});

it('rejects a map link that is not Google Maps', function () {
    $this->actingAs($this->admin)
        ->post(route('admin.properties.update', $this->propertyId), propertyForm(['map_url' => 'https://evil.example/map']))
        ->assertSessionHasErrors('map_url');

    expect(DB::table('properties')->where('id', $this->propertyId)->value('map_url'))->toBe(SHORT_LINK);
});

it('expands short links already saved', function () {
    Http::fake([SHORT_LINK => Http::response('', 302, ['Location' => PLACE_URL])]);

    $this->artisan('maps:expand-short-links')->assertSuccessful();

    expect(DB::table('properties')->where('id', $this->propertyId)->value('map_url'))->toBe(PLACE_URL);
});

it('only reports what it would change on a dry run', function () {
    Http::fake([SHORT_LINK => Http::response('', 302, ['Location' => PLACE_URL])]);

    $this->artisan('maps:expand-short-links --dry-run')->assertSuccessful();

    expect(DB::table('properties')->where('id', $this->propertyId)->value('map_url'))->toBe(SHORT_LINK);
});

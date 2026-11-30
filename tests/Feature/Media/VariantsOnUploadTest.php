<?php

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $this->admin = User::forceCreate(['name' => 'Admin', 'email' => uniqid('a').'@example.com', 'password' => 'x', 'email_verified_at' => now()]);
    $this->admin->roles()->attach(Role::firstOrCreate(['name' => 'admin']));
});

it('makes the copies of property photos an admin uploads', function () {
    $this->actingAs($this->admin)->post(route('admin.properties.store'), [
        'property_name' => 'Villa Baru', 'property_location' => 'Canggu', 'bedroom' => 2, 'bathroom' => 2, 'property_type' => 'Villa',
        'land_area' => 100, 'building_area' => 80, 'images' => [UploadedFile::fake()->image('front.jpg', 2400, 1600)],
    ])->assertSessionHasNoErrors()->assertSessionMissing('error');

    $path = DB::table('property_images')->value('image_url');

    expect(Storage::disk('public')->exists(dirname($path).'/_v/'.basename($path).'.thumb.webp'))->toBeTrue()
        ->and(Storage::disk('public')->exists(dirname($path).'/_v/'.basename($path).'.large.webp'))->toBeTrue();
});

it('refuses an upload that is not a photo', function () {
    $this->actingAs($this->admin)->post(route('admin.properties.store'), [
        'property_name' => 'Villa Baru', 'property_type' => 'Villa',
        'images' => [UploadedFile::fake()->create('vector.svg', 10, 'image/svg+xml')],
    ])->assertSessionHasErrors('images.0');
});

it('backfills copies for images uploaded before', function () {
    Storage::disk('public')->put('website/sliders/image/s.jpg', UploadedFile::fake()->image('s.jpg', 3000, 1500)->get());

    $this->artisan('media:variants --dry-run')->expectsOutput('1 image(s) need copies.')->assertSuccessful();
    expect(Storage::disk('public')->exists('website/sliders/image/_v/s.jpg.large.webp'))->toBeFalse();

    $this->artisan('media:variants')->assertSuccessful();
    expect(Storage::disk('public')->exists('website/sliders/image/_v/s.jpg.large.webp'))->toBeTrue();

    $this->artisan('media:variants --dry-run')->expectsOutput('0 image(s) need copies.')->assertSuccessful();
});

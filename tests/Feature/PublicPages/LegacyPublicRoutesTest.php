<?php

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Public pages are Inertia pages inside PublicLayout (feature-aware header and footer). The old
 * Blade pages linked to hidden products, hardcoded contacts and printed the server version.
 */
beforeEach(function () {
    $this->withoutVite();
});

function developerProject(array $overrides = []): int
{
    return DB::table('developer_projects')->insertGetId(array_merge([
        'title' => 'Villa Kembar Siyam', 'slug' => 'villa-kembar-siyam', 'type' => 'Villa', 'status' => 'Dalam Proses',
        'description' => 'villa elit', 'description_1' => 'Satu', 'description_2' => 'Dua', 'description_3' => 'Tiga',
        'highlight_path' => 'projects/h1.jpg', 'highlight_1_path' => 'projects/h2.jpg',
        'youtube_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'location' => 'Canggu', 'maps_url' => '',
        'banner_image' => 'projects/banner.jpg', 'created_at' => now(), 'updated_at' => now(),
    ], $overrides));
}

function plainProperty(): int
{
    return DB::table('properties')->insertGetId([
        'property_name' => 'Kamil Villas', 'property_location' => 'Seminyak', 'bedroom' => 2, 'bathroom' => 2, 'property_type' => 'Villa',
        'land_area' => 100, 'building_area' => 80, 'map_url' => 'https://maps.example', 'created_at' => now(), 'updated_at' => now(),
    ]);
}

it('renders a developer project as an Inertia page', function () {
    $id = developerProject();
    DB::table('developer_project_images')->insert(['project_id' => $id, 'image_path' => 'projects/g1.jpg', 'created_at' => now(), 'updated_at' => now()]);

    $this->get(route('project.show', 'villa-kembar-siyam'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->where('project.title', 'Villa Kembar Siyam')
            ->where('project.type', 'Villa')
            ->where('project.youtube_id', 'dQw4w9WgXcQ')
            ->where('project.banner_url', '/storage/projects/banner.jpg')
            ->where('project.highlights', ['/storage/projects/h1.jpg', '/storage/projects/h2.jpg'])
            ->where('project.gallery', ['/storage/projects/g1.jpg'])
            ->has('partners'));
});

it('leaves out a YouTube link it cannot read', function () {
    developerProject(['youtube_url' => 'not a video']);

    $this->get(route('project.show', 'villa-kembar-siyam'))
        ->assertInertia(fn (Assert $page) => $page->where('project.youtube_id', null));
});

it('sends /properties/{id} to the live sale listing, then the live auction', function () {
    $propertyId = plainProperty();
    $auctionId = DB::table('property_auctions')->insertGetId([
        'property_id' => $propertyId, 'open_bid' => 1, 'bid_increment' => 1, 'market_value' => 1,
        'date_start' => now()->toDateString(), 'date_finish' => now()->addWeek()->toDateString(),
        'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
    ]);
    $this->get("/properties/{$propertyId}")->assertRedirect(route('auctions.show', $auctionId));

    $listingId = DB::table('property_consignments')->insertGetId([
        'property_id' => $propertyId, 'property_value' => 1, 'market_value' => 1, 'ownership' => 'SHM',
        'listing_type' => 'Freehold', 'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
    ]);
    $this->get("/properties/{$propertyId}")->assertRedirect(route('property-for-sale.show', $listingId));
});

it('answers 404 for a property that is not listed', function () {
    $this->get('/properties/'.plainProperty())->assertNotFound();
});

it('moves the old example villa page to the sale listings', function () {
    $this->get('/villa/nusa-dua-penida')->assertStatus(301)->assertRedirect('/property-for-sale');
});

it('does not tell visitors the server versions', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page->missing('laravelVersion')->missing('phpVersion'));
});

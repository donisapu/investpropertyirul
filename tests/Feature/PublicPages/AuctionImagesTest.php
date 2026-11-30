<?php

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Two auctions of one property share the eager-loaded property model; its public image `url` must
 * read /storage/... once, not /storage//storage/... (staging auctions 16 and 17, 2026-11-30).
 */
beforeEach(function () {
    $this->withoutVite();
    $this->propertyId = DB::table('properties')->insertGetId([
        'property_name' => 'Villa Modern Loft', 'property_location' => 'Canggu', 'bedroom' => 2, 'bathroom' => 2,
        'property_type' => 'Villa', 'land_area' => 200, 'building_area' => 150, 'map_url' => 'https://maps.example',
        'created_at' => now(), 'updated_at' => now(),
    ]);
    DB::table('property_images')->insert([
        'property_id' => $this->propertyId, 'image_url' => 'properties/18/images/a.jpg', 'created_at' => now(), 'updated_at' => now(),
    ]);
    DB::table('property_documents')->insert([
        'property_id' => $this->propertyId, 'document_name' => 'SHM', 'document_url' => 'properties/18/docs/shm.pdf', 'created_at' => now(), 'updated_at' => now(),
    ]);

    $auction = fn (string $status) => DB::table('property_auctions')->insertGetId([
        'property_id' => $this->propertyId, 'open_bid' => 500000000, 'bid_increment' => 5000000, 'market_value' => 800000000,
        'date_start' => now()->subDay()->toDateString(), 'date_finish' => now()->addWeek()->toDateString(),
        'status' => $status, 'created_at' => now(), 'updated_at' => now(),
    ]);
    $this->first = $auction('active');
    $this->second = $auction('no_winner');
});

it('lists every auction of a shared property with a single /storage prefix', function () {
    $this->get(route('auctions.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Auctions/Index')
            ->where('auctions.data.0.property.images.0.url', '/storage/properties/18/images/a.jpg')
            ->where('auctions.data.1.property.images.0.url', '/storage/properties/18/images/a.jpg'));
});

it('shows auction images and documents with a single /storage prefix', function () {
    $this->get(route('auctions.show', $this->first))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Auctions/Show')
            ->where('auction.property.images.0.url', '/storage/properties/18/images/a.jpg')
            ->where('auction.property.documents.0.url', '/storage/properties/18/docs/shm.pdf'));
});

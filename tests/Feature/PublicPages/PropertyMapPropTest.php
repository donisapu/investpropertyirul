<?php

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

/* Detail pages get the map ready to render, so no page parses the admin's link itself. */
beforeEach(function () {
    $this->withoutVite();
    $this->propertyId = DB::table('properties')->insertGetId([
        'property_name' => 'Kutabex', 'property_location' => 'Kuta', 'bedroom' => 1, 'bathroom' => 1, 'property_type' => 'Hotel',
        'land_area' => 100, 'building_area' => 80, 'created_at' => now(), 'updated_at' => now(),
        'map_url' => 'https://www.google.com/maps/place/Kutabex/@-8.71,115.16,17z/data=!8m2!3d-8.7123!4d115.1688',
    ]);
});

$expected = [
    'embed_url' => 'https://maps.google.com/maps?q=-8.7123,115.1688&z=16&output=embed',
    'open_url' => 'https://www.google.com/maps/place/Kutabex/@-8.71,115.16,17z/data=!8m2!3d-8.7123!4d115.1688',
];

it('gives the auction page an embeddable map', function () use ($expected) {
    $auctionId = DB::table('property_auctions')->insertGetId([
        'property_id' => $this->propertyId, 'open_bid' => 500000000, 'bid_increment' => 5000000, 'market_value' => 800000000,
        'date_start' => now()->subDay()->toDateString(), 'date_finish' => now()->addWeek()->toDateString(),
        'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
    ]);

    $this->get(route('auctions.show', $auctionId))
        ->assertInertia(fn (Assert $page) => $page->where('auction.property.map', $expected));
});

it('gives the sale page an embeddable map', function () use ($expected) {
    $listingId = DB::table('property_consignments')->insertGetId([
        'property_id' => $this->propertyId, 'property_value' => 750000000, 'market_value' => 900000000, 'ownership' => 'SHM',
        'listing_type' => 'Freehold', 'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
    ]);

    $this->get(route('property-for-sale.show', $listingId))
        ->assertInertia(fn (Assert $page) => $page->where('property.map', $expected));
});

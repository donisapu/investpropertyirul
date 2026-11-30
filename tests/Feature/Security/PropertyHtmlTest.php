<?php

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * detail / market / timeline are admin-written HTML that the auction page renders with
 * dangerouslySetInnerHTML. Formatting stays; scripts, event handlers and javascript: links go.
 */
it('keeps formatting but strips script from property HTML on the public page', function () {
    $this->withoutVite();
    $propertyId = DB::table('properties')->insertGetId([
        'property_name' => 'Kos', 'property_location' => 'Kuta', 'bedroom' => 1, 'bathroom' => 1, 'property_type' => 'Kos',
        'land_area' => 1, 'building_area' => 1, 'created_at' => now(), 'updated_at' => now(),
        'detail' => '<p>Dekat <strong>pantai</strong></p><script>alert(1)</script><img src="x" onerror="alert(2)">',
        'market' => '<a href="javascript:alert(3)">klik</a><ul><li>Satu</li></ul>',
        'timeline' => '<p onclick="alert(4)">Q1 2027</p>',
    ]);
    $auctionId = DB::table('property_auctions')->insertGetId([
        'property_id' => $propertyId, 'open_bid' => 1, 'bid_increment' => 1, 'market_value' => 1,
        'date_start' => now()->toDateString(), 'date_finish' => now()->addWeek()->toDateString(),
        'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
    ]);

    $this->get(route('auctions.show', $auctionId))->assertInertia(fn (Assert $page) => $page
        ->where('auction.property.detail', '<p>Dekat <strong>pantai</strong></p><img />') // relative src and onerror dropped
        ->where('auction.property.market', '<a rel="noopener noreferrer">klik</a><ul><li>Satu</li></ul>')
        ->where('auction.property.timeline', '<p>Q1 2027</p>'));
});

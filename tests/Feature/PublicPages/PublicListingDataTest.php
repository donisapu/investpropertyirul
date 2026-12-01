<?php

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * The public listing pages: what they show, in which order, and what they send to the browser.
 * /property-for-sale mixes sale listings and open auctions; it used to load every row, shuffle
 * them and cut pages in PHP, so page 2 could repeat page 1. The auction pages sent the whole
 * model, including the participants' WhatsApp group link.
 */
beforeEach(function () {
    $this->withoutVite();
});

function pubProperty(array $overrides = []): int
{
    return DB::table('properties')->insertGetId(array_merge([
        'property_name' => 'Villa '.uniqid(), 'property_location' => 'Canggu', 'bedroom' => 2, 'bathroom' => 1,
        'property_type' => 'Villa', 'land_area' => 120, 'building_area' => 90, 'created_at' => now(), 'updated_at' => now(),
    ], $overrides));
}

function pubSale(array $property = [], array $overrides = []): int
{
    return DB::table('property_consignments')->insertGetId(array_merge([
        'property_id' => pubProperty($property), 'property_value' => 1_000_000_000, 'market_value' => 1_200_000_000,
        'ownership' => 'SHM', 'listing_type' => 'Freehold', 'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
    ], $overrides));
}

function pubAuction(array $property = [], array $overrides = []): int
{
    return DB::table('property_auctions')->insertGetId(array_merge([
        'property_id' => pubProperty($property), 'open_bid' => 500_000_000, 'bid_increment' => 5_000_000, 'market_value' => 800_000_000,
        'date_start' => now()->subDay(), 'date_finish' => now()->addWeek(), 'status' => 'active', 'type' => 'auction',
        'followup_whatsapp' => '6281200000000', 'followup_group_url' => 'https://chat.whatsapp.com/SECRET',
        'terms' => 'Syarat internal', 'created_at' => now(), 'updated_at' => now(),
    ], $overrides));
}

function pubListing(array $query = []): array
{
    $props = [];
    test()->get(route('property-for-sale.index', $query))->assertOk()
        ->assertInertia(function (Assert $page) use (&$props) {
            $props = $page->toArray()['props']['properties'];
        });

    return $props;
}

it('pages sale listings and open auctions newest first, without repeats', function () {
    $made = [];
    foreach (range(1, 12) as $i) {
        $at = ['created_at' => now()->subDays(12 - $i)];
        $made[] = $i % 3 === 0 ? 'auction:'.pubAuction([], $at) : 'sale:'.pubSale([], $at);
    }

    $first = pubListing();
    $second = pubListing(['page' => 2]);
    $key = fn ($card) => $card['listing_category'].':'.$card['listing_id'];

    expect($first['total'])->toBe(12)
        ->and(count($first['data']))->toBe(9)
        ->and(array_map($key, [...$first['data'], ...$second['data']]))->toBe(array_reverse($made));
});

it('lists only what can be bought: active sales and upcoming or running auctions', function () {
    pubSale(['property_name' => 'Dijual']);
    pubSale(['property_name' => 'Terjual'], ['status' => 'sold']);
    pubAuction(['property_name' => 'Segera'], ['status' => 'upcoming']);
    foreach (['draft', 'closed', 'no_winner', 'cancelled', 'suspended'] as $status) {
        pubAuction(['property_name' => "Lelang {$status}"], ['status' => $status]);
    }

    $names = collect(pubListing()['data'])->pluck('name')->sort()->values()->all();

    expect($names)->toBe(['Dijual', 'Segera']);
});

it('filters by text, location, type, category and price across both kinds', function () {
    pubSale(['property_name' => 'Rumah Sanur', 'property_location' => 'Sanur', 'property_type' => 'Rumah'], ['property_value' => 900_000_000]);
    pubSale(['property_name' => 'Villa Ubud', 'property_location' => 'Ubud'], ['property_value' => 3_000_000_000]);
    pubAuction(['property_name' => 'Villa Lelang', 'property_location' => 'Ubud'], ['open_bid' => 800_000_000]);

    $names = fn (array $query) => collect(pubListing($query)['data'])->pluck('name')->sort()->values()->all();

    expect($names(['search' => 'sanur']))->toBe(['Rumah Sanur'])
        ->and($names(['location' => 'Ubud']))->toBe(['Villa Lelang', 'Villa Ubud'])
        ->and($names(['type' => 'Rumah']))->toBe(['Rumah Sanur'])
        ->and($names(['listing_category' => 'auction']))->toBe(['Villa Lelang'])
        ->and($names(['max_price' => 1_000_000_000]))->toBe(['Rumah Sanur', 'Villa Lelang'])
        ->and($names(['min_price' => 1_000_000_000]))->toBe(['Villa Ubud']);
});

it('ignores filter values it does not understand instead of failing', function () {
    pubSale();
    pubAuction();

    expect(pubListing(['min_price' => 'abc', 'listing_category' => 'x', 'type' => 'Castle', 'page' => 'z'])['total'])->toBe(2);
});

it('sends one card shape for sales and auctions', function () {
    pubSale(['property_name' => 'Villa Jual'], ['ownership' => 'Leasehold', 'lease_term' => 25, 'booking_fee_percent' => 2, 'created_at' => now()->subDay()]);
    pubAuction(['property_name' => 'Villa Lelang'], ['type' => 'cessie']);

    [$auction, $sale] = pubListing()['data'];
    $keys = ['id', 'listing_id', 'listing_category', 'name', 'loc', 'price', 'ownership', 'lease_term', 'type', 'status',
        'auction_type', 'booked', 'booking_fee_percent', 'specs', 'image'];

    expect(array_keys($sale))->toBe($keys)
        ->and(array_keys($auction))->toBe($keys)
        ->and($sale)->toMatchArray(['listing_category' => 'sale', 'ownership' => 'Leasehold', 'lease_term' => 25, 'auction_type' => null, 'booked' => false])
        ->and($auction)->toMatchArray(['listing_category' => 'auction', 'ownership' => 'Auction / Cessie', 'auction_type' => 'cessie', 'price' => 500_000_000])
        ->and($sale['specs'])->toBe(['bedroom' => 2, 'bathroom' => 1, 'area' => '90sqm']);
});

it('keeps private auction fields off the auction pages', function () {
    $id = pubAuction();
    $private = ['followup_whatsapp', 'followup_group_url', 'terms', 'winner_bid_id', 'cancel_reason', 'cancelled_at', 'closed_at'];

    $this->get(route('auctions.show', $id))->assertInertia(fn (Assert $page) => $page
        ->where('auction.id', $id)
        ->missing('auction.followup_group_url')
        ->missing('auction.followup_whatsapp')
        ->missing('auction.terms')
        ->missing('auction.winner_bid_id')
        ->missing('auction.property.map_url')
        ->has('auction.property.map')
        ->has('auction.property.images')
        ->has('auction.property.documents'));

    $this->get(route('auctions.index'))->assertInertia(function (Assert $page) use ($private) {
        $card = $page->toArray()['props']['auctions']['data'][0];
        expect(array_intersect($private, array_keys($card)))->toBe([])
            ->and(array_keys($card['property']))->toBe(['property_name', 'property_location', 'bedroom', 'bathroom', 'land_area', 'images']);
    });
});

it('lists auctions on /auctions except drafts and cancelled ones', function () {
    pubAuction(['property_name' => 'Aktif']);
    pubAuction(['property_name' => 'Selesai'], ['status' => 'no_winner']);
    pubAuction(['property_name' => 'Draft'], ['status' => 'draft']);
    pubAuction(['property_name' => 'Batal'], ['status' => 'cancelled']);

    $this->get(route('auctions.index'))->assertInertia(function (Assert $page) {
        $names = collect($page->toArray()['props']['auctions']['data'])->pluck('property.property_name')->sort()->values()->all();
        expect($names)->toBe(['Aktif', 'Selesai']);
    });
});

it('answers 404 for a draft auction', function () {
    $this->get(route('auctions.show', pubAuction([], ['status' => 'draft'])))->assertNotFound();
});

it('lists running and upcoming auctions before finished ones', function () {
    pubAuction(['property_name' => 'Selesai'], ['status' => 'completed', 'date_start' => now()->subMonth()]);
    pubAuction(['property_name' => 'Tanpa pemenang'], ['status' => 'no_winner', 'date_start' => now()->subWeeks(2)]);
    pubAuction(['property_name' => 'Segera'], ['status' => 'upcoming', 'date_start' => now()->addDay()]);
    pubAuction(['property_name' => 'Berjalan'], ['status' => 'active', 'date_start' => now()->subDay()]);

    $this->get(route('auctions.index'))->assertInertia(function (Assert $page) {
        $rows = collect($page->toArray()['props']['auctions']['data']);
        expect($rows->pluck('property.property_name')->all())->toBe(['Berjalan', 'Segera', 'Selesai', 'Tanpa pemenang'])
            ->and($rows->pluck('status')->all())->toBe(['active', 'upcoming', 'completed', 'no_winner']);
    });
});

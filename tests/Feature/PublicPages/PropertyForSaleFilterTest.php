<?php

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * The public type filter must use the values admins store (Rumah, Kos, ...). It used to offer
 * Villa / Apartment / House, so "Rumah" searched for "House" and Kos could not be filtered at all.
 */
function typedSaleListing(string $name, string $type): void
{
    $propertyId = DB::table('properties')->insertGetId([
        'property_name' => $name, 'property_location' => 'Bali', 'bedroom' => 2, 'bathroom' => 1, 'property_type' => $type,
        'land_area' => 100, 'building_area' => 80, 'map_url' => 'https://maps.example', 'created_at' => now(), 'updated_at' => now(),
    ]);
    DB::table('property_consignments')->insert([
        'property_id' => $propertyId, 'property_value' => 750000000, 'market_value' => 900000000, 'ownership' => 'SHM', 'listing_type' => 'Freehold',
        'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
    ]);
}

beforeEach(function () {
    $this->withoutVite();
    typedSaleListing('Kos Putra Bali', 'Kos');
    typedSaleListing('Rumah Minimalis', 'Rumah');
});

it('filters sale listings by the property types admins store', function (string $type, string $name) {
    $this->get(route('property-for-sale.index', ['type' => $type]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('PropertyForSale/Index')
            ->has('properties.data', 1)
            ->where('properties.data.0.name', $name));
})->with([
    'kos' => ['Kos', 'Kos Putra Bali'],
    'rumah' => ['Rumah', 'Rumah Minimalis'],
]);

it('offers the filter the same types as the admin property form', function () {
    $this->get(route('property-for-sale.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('propertyTypes', [
                ['value' => 'Rumah', 'label' => 'Rumah'],
                ['value' => 'Apartemen', 'label' => 'Apartemen'],
                ['value' => 'Kos', 'label' => 'Kos'],
                ['value' => 'Restoran', 'label' => 'Restoran'],
                ['value' => 'Hotel', 'label' => 'Hotel'],
                ['value' => 'Ruko', 'label' => 'Ruko'],
                ['value' => 'Villa', 'label' => 'Villa'],
            ]));
});

<?php

use App\Services\Media\ImageVariants;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

/* Cards get the thumb copy, detail pages and heroes the large copy. */
beforeEach(function () {
    $this->withoutVite();
    Storage::fake('public');
    Cache::flush();
});

function photoWithCopies(string $path): void
{
    Storage::disk('public')->put($path, UploadedFile::fake()->image('p.jpg', 2400, 1600)->get());
    app(ImageVariants::class)->generate($path);
}

function listedProperty(): array
{
    photoWithCopies('properties/7/images/p.jpg');
    $propertyId = DB::table('properties')->insertGetId([
        'property_name' => 'Kamil Villas', 'property_location' => 'Seminyak', 'bedroom' => 2, 'bathroom' => 2, 'property_type' => 'Villa',
        'land_area' => 100, 'building_area' => 80, 'created_at' => now(), 'updated_at' => now(),
    ]);
    DB::table('property_images')->insert(['property_id' => $propertyId, 'image_url' => 'properties/7/images/p.jpg', 'created_at' => now(), 'updated_at' => now()]);

    return [$propertyId, '/storage/properties/7/images/_v/p.jpg.thumb.webp', '/storage/properties/7/images/_v/p.jpg.large.webp'];
}

it('uses copies on the sale listing and its detail page', function () {
    [$propertyId, $thumb, $large] = listedProperty();
    $listingId = DB::table('property_consignments')->insertGetId([
        'property_id' => $propertyId, 'property_value' => 1, 'market_value' => 1, 'ownership' => 'SHM',
        'listing_type' => 'Freehold', 'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
    ]);

    $this->get(route('property-for-sale.index'))
        ->assertInertia(fn (Assert $page) => $page->where('properties.data.0.image', $thumb));
    $this->get(route('property-for-sale.show', $listingId))
        ->assertInertia(fn (Assert $page) => $page->where('property.main_image', $large)->where('property.images', [$large]));
});

it('uses copies on the auction list and detail page', function () {
    [$propertyId, $thumb, $large] = listedProperty();
    $auctionId = DB::table('property_auctions')->insertGetId([
        'property_id' => $propertyId, 'open_bid' => 1, 'bid_increment' => 1, 'market_value' => 1,
        'date_start' => now()->toDateString(), 'date_finish' => now()->addWeek()->toDateString(),
        'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
    ]);

    $this->get(route('auctions.index'))
        ->assertInertia(fn (Assert $page) => $page->where('auctions.data.0.property.images.0.thumb_url', $thumb));
    $this->get(route('auctions.show', $auctionId))
        ->assertInertia(fn (Assert $page) => $page->where('auction.property.images.0.url', $large));
});

it('uses copies on the developer project page and homepage', function () {
    photoWithCopies('projects/banners/b.jpg');
    photoWithCopies('projects/9/images/g.jpg');
    $projectId = DB::table('developer_projects')->insertGetId([
        'title' => 'Villa Kembar', 'slug' => 'villa-kembar', 'type' => 'Villa', 'status' => 'Dalam Proses',
        'description' => 'x', 'description_1' => 'x', 'description_2' => 'x', 'description_3' => 'x',
        'highlight_path' => '', 'highlight_1_path' => '', 'youtube_url' => '', 'location' => 'Canggu', 'maps_url' => '',
        'banner_image' => 'projects/banners/b.jpg', 'created_at' => now(), 'updated_at' => now(),
    ]);
    DB::table('developer_project_images')->insert(['project_id' => $projectId, 'image_path' => 'projects/9/images/g.jpg', 'created_at' => now(), 'updated_at' => now()]);
    photoWithCopies('website/sliders/image/s.jpg');
    DB::table('slider_images')->insert(['image_path' => 'website/sliders/image/s.jpg', 'created_at' => now(), 'updated_at' => now()]);

    $this->get(route('project.show', 'villa-kembar'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('project.banner_url', '/storage/projects/banners/_v/b.jpg.large.webp')
            ->where('project.gallery', ['/storage/projects/9/images/_v/g.jpg.thumb.webp']));

    $this->get('/')
        ->assertInertia(fn (Assert $page) => $page
            ->where('projects.0.banner_thumb_url', '/storage/projects/banners/_v/b.jpg.thumb.webp')
            ->where('sliders.0.large_url', '/storage/website/sliders/image/_v/s.jpg.large.webp'));
});

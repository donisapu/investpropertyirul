<?php

use App\Services\Media\ImageVariants;
use App\Support\Media;
use Illuminate\Support\Facades\Storage;

/*
 * Admins upload 2–4 MB photos (up to 3840px PNG). Public pages show a WebP copy sized for the
 * spot: `thumb` on cards, `large` on detail pages. Until a copy exists the original is served.
 */
beforeEach(function () {
    Storage::fake('public');
});

function fakePhoto(string $path, int $width, int $height): void
{
    $image = imagecreatetruecolor($width, $height);
    imagefill($image, 0, 0, imagecolorallocate($image, 120, 160, 200));
    ob_start();
    imagepng($image);
    Storage::disk('public')->put($path, ob_get_clean());
}

it('makes a thumb and a large WebP no wider than their limits', function () {
    fakePhoto('properties/1/images/a.png', 3000, 2000);

    app(ImageVariants::class)->generate('properties/1/images/a.png');

    $thumb = getimagesizefromstring(Storage::disk('public')->get('properties/1/images/_v/a.png.thumb.webp'));
    $large = getimagesizefromstring(Storage::disk('public')->get('properties/1/images/_v/a.png.large.webp'));

    expect([$thumb[0], $thumb[1], $thumb['mime']])->toBe([640, 427, 'image/webp'])
        ->and([$large[0], $large[1], $large['mime']])->toBe([1920, 1280, 'image/webp']);
});

it('never upscales a small photo', function () {
    fakePhoto('properties/1/images/small.png', 500, 400);

    app(ImageVariants::class)->generate('properties/1/images/small.png');

    expect(getimagesizefromstring(Storage::disk('public')->get('properties/1/images/_v/small.png.large.webp'))[0])->toBe(500);
});

it('serves the copy once it exists and the original before that', function () {
    fakePhoto('projects/banners/b.png', 2400, 1200);

    expect(Media::url('projects/banners/b.png', 'large'))->toBe('/storage/projects/banners/b.png');

    app(ImageVariants::class)->generate('projects/banners/b.png');

    expect(Media::url('projects/banners/b.png', 'large'))->toBe('/storage/projects/banners/_v/b.png.large.webp')
        ->and(Media::url('projects/banners/b.png', 'thumb'))->toBe('/storage/projects/banners/_v/b.png.thumb.webp')
        ->and(Media::url('projects/banners/b.png'))->toBe('/storage/projects/banners/b.png')
        ->and(Media::url(null, 'thumb'))->toBeNull();
});

it('skips files that are not photos and files that are broken', function () {
    Storage::disk('public')->put('properties/1/documents/shm.pdf', '%PDF-1.4');
    Storage::disk('public')->put('properties/1/images/broken.jpg', 'not an image');

    $variants = app(ImageVariants::class);

    expect($variants->generate('properties/1/documents/shm.pdf'))->toBeFalse()
        ->and($variants->generate('properties/1/images/broken.jpg'))->toBeFalse()
        ->and(Storage::disk('public')->exists('properties/1/images/_v/broken.jpg.thumb.webp'))->toBeFalse();
});

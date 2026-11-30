<?php

namespace App\Services\Media;

use Illuminate\Support\Facades\Storage;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;
use Throwable;

/**
 * Makes the WebP copies public pages show instead of the uploaded original:
 * `thumb` for cards and thumbnails, `large` for detail pages and heroes.
 * Copies live next to the original: dir/_v/<file>.<variant>.webp (see App\Support\Media).
 */
class ImageVariants
{
    public const WIDTHS = ['thumb' => 640, 'large' => 1920];

    private const QUALITY = 80;

    private const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

    public static function pathFor(string $path, string $variant): string
    {
        $dir = trim(dirname($path), './');

        return ($dir === '' ? '' : $dir.'/').'_v/'.basename($path).'.'.$variant.'.webp';
    }

    /** True when every copy exists afterwards. Never throws: a failed copy means the original is served. */
    public function generate(string $path, bool $force = false): bool
    {
        $disk = Storage::disk('public');
        $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));

        if (! in_array($extension, self::EXTENSIONS, true) || ! $disk->exists($path)) {
            return false;
        }

        $missing = array_filter(
            self::WIDTHS,
            fn (string $variant) => $force || ! $disk->exists(self::pathFor($path, $variant)),
            ARRAY_FILTER_USE_KEY,
        );
        if ($missing === []) {
            return true;
        }

        $previousLimit = ini_get('memory_limit');
        ini_set('memory_limit', '512M'); // a 4000px photo needs ~70 MB decoded; FPM defaults to 128M

        try {
            $manager = new ImageManager(new Driver());
            $source = $disk->get($path);

            foreach ($missing as $variant => $width) {
                $encoded = $manager->read($source)->scaleDown(width: $width)->toWebp(self::QUALITY);
                $disk->put(self::pathFor($path, $variant), (string) $encoded);
            }

            return true;
        } catch (Throwable $e) {
            report($e);

            return false;
        } finally {
            ini_set('memory_limit', $previousLimit);
        }
    }
}

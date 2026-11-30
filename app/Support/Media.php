<?php

namespace App\Support;

use App\Services\Media\ImageVariants;
use Illuminate\Support\Facades\Storage;

/** Public URL of an uploaded image, preferring its WebP copy when one has been made. */
final class Media
{
    public static function url(?string $path, ?string $variant = null): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        if ($variant !== null) {
            $copy = ImageVariants::pathFor($path, $variant);
            if (Storage::disk('public')->exists($copy)) {
                return Storage::url($copy);
            }
        }

        return Storage::url($path);
    }
}

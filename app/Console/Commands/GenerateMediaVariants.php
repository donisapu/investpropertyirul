<?php

namespace App\Console\Commands;

use App\Services\Media\ImageVariants;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class GenerateMediaVariants extends Command
{
    protected $signature = 'media:variants {--dry-run : Only count the images that still need copies} {--force : Remake copies that already exist}';

    protected $description = 'Make the thumb/large WebP copies of uploaded images that do not have them yet';

    public function handle(ImageVariants $variants): int
    {
        $disk = Storage::disk('public');
        $pending = collect($disk->allFiles())
            ->reject(fn (string $path) => str_contains($path, '/_v/') || str_starts_with($path, '_v/'))
            ->filter(fn (string $path) => in_array(strtolower(pathinfo($path, PATHINFO_EXTENSION)), ['jpg', 'jpeg', 'png', 'webp'], true))
            ->filter(fn (string $path) => $this->option('force') || collect(array_keys(ImageVariants::WIDTHS))
                ->contains(fn (string $variant) => ! $disk->exists(ImageVariants::pathFor($path, $variant))))
            ->values();

        $this->info("{$pending->count()} image(s) need copies.");
        if ($this->option('dry-run')) {
            return self::SUCCESS;
        }

        $failed = 0;
        foreach ($pending as $path) {
            if (! $variants->generate($path, (bool) $this->option('force'))) {
                $failed++;
                $this->warn("Could not make copies of {$path}");
            }
        }

        $this->info('Done: '.($pending->count() - $failed)." made, {$failed} failed.");

        return self::SUCCESS;
    }
}

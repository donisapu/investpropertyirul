<?php

namespace App\Jobs;

use App\Services\Media\ImageVariants;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;

/** Makes the WebP copies of one uploaded image. Dispatched after the admin's response is sent. */
class GenerateImageVariants implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    public function __construct(public string $path)
    {
    }

    public function handle(ImageVariants $variants): void
    {
        $variants->generate($this->path);
    }
}

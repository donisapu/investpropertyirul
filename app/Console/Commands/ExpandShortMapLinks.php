<?php

namespace App\Console\Commands;

use App\Models\Properties;
use App\Support\MapEmbed;
use App\Support\MapLinkResolver;
use Illuminate\Console\Command;

class ExpandShortMapLinks extends Command
{
    protected $signature = 'maps:expand-short-links {--dry-run : List the changes without saving them}';

    protected $description = 'Replace saved Google Maps share links with the embeddable place URL they point to';

    public function handle(MapLinkResolver $resolver): int
    {
        $dryRun = (bool) $this->option('dry-run');

        Properties::query()->whereNotNull('map_url')->orderBy('id')->each(function (Properties $property) use ($resolver, $dryRun) {
            if (! MapEmbed::isShortLink($property->map_url)) {
                return;
            }

            $expanded = $resolver->expand($property->map_url);
            if ($expanded === $property->map_url) {
                $this->warn("#{$property->id} {$property->property_name}: could not expand {$property->map_url}");

                return;
            }

            $this->line("#{$property->id} {$property->property_name}: {$property->map_url} -> {$expanded}");
            if (! $dryRun) {
                $property->forceFill(['map_url' => $expanded])->save();
            }
        });

        return self::SUCCESS;
    }
}

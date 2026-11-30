<?php

namespace App\Support;

use Illuminate\Support\Facades\Http;
use Throwable;

/**
 * Follows a Google Maps share link (maps.app.goo.gl/...) to the place URL behind it, which carries
 * the pin and can be embedded. Anything else, or any failure, returns the input unchanged so a save
 * never fails because Google is slow.
 */
class MapLinkResolver
{
    private const MAX_HOPS = 3;

    public function expand(?string $url): ?string
    {
        if (! MapEmbed::isShortLink($url)) {
            return $url;
        }

        $current = trim((string) $url);
        try {
            for ($hop = 0; $hop < self::MAX_HOPS; $hop++) {
                $response = Http::withoutRedirecting()->timeout(5)->get($current);
                $location = $response->header('Location');
                if (! $response->redirect() || $location === '') {
                    break;
                }
                $current = $location;
                if (! MapEmbed::isShortLink($current)) {
                    break;
                }
            }
        } catch (Throwable $e) {
            report($e);

            return $url;
        }

        $map = MapEmbed::fromInput($current);

        return $map !== null && $map['embed_url'] !== null ? $current : $url;
    }
}

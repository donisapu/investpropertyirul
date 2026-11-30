<?php

namespace App\Support;

/**
 * Turns the Google Maps link an admin pastes into something a public page can show.
 *
 * Google lets only /maps/embed URLs (and maps?…&output=embed) into an iframe; share links and
 * place URLs render a blank box. Anything that is not on a Google Maps host is refused, so the
 * page never iframes an arbitrary site.
 */
final class MapEmbed
{
    private const SHORT_HOSTS = ['maps.app.goo.gl', 'goo.gl'];

    /** @return array{embed_url: ?string, open_url: string}|null */
    public static function fromInput(?string $input): ?array
    {
        $url = self::normalise($input);
        if ($url === null) {
            return null;
        }

        $host = strtolower((string) parse_url($url, PHP_URL_HOST));
        $path = (string) parse_url($url, PHP_URL_PATH);

        if (in_array($host, self::SHORT_HOSTS, true)) {
            if ($host === 'goo.gl' && ! str_starts_with($path, '/maps')) {
                return null;
            }

            return ['embed_url' => null, 'open_url' => $url];
        }

        if (! self::isGoogleMapsHost($host)) {
            return null;
        }

        if (str_starts_with($path, '/maps/embed')) {
            // pb embeds carry the centre as !2d<lng>!3d<lat>.
            $open = preg_match('/!2d(-?[\d.]+)!3d(-?[\d.]+)/', $url, $m)
                ? "https://www.google.com/maps?q={$m[2]},{$m[1]}"
                : $url;

            return ['embed_url' => $url, 'open_url' => $open];
        }

        $query = self::placeQuery($url, $path);

        return [
            'embed_url' => $query === null ? null : 'https://maps.google.com/maps?q='.$query.'&z=16&output=embed',
            'open_url' => $url,
        ];
    }

    public static function isShortLink(?string $input): bool
    {
        $url = self::normalise($input);

        return $url !== null && in_array(strtolower((string) parse_url($url, PHP_URL_HOST)), self::SHORT_HOSTS, true);
    }

    private static function normalise(?string $input): ?string
    {
        $url = trim((string) $input);
        if ($url === '') {
            return null;
        }

        if (str_contains($url, '<iframe')) {
            if (! preg_match('/src=["\']([^"\']+)["\']/i', $url, $m)) {
                return null;
            }
            $url = html_entity_decode($m[1]);
        }

        if (preg_match('/^(www\.|maps\.)/i', $url)) {
            $url = 'https://'.$url;
        }

        return preg_match('#^https?://#i', $url) ? $url : null;
    }

    private static function isGoogleMapsHost(string $host): bool
    {
        return (bool) preg_match('/^(www\.|maps\.)?google\.(com|co\.id)$/', $host);
    }

    /** Pin (!3d lat !4d lng), then map centre (@lat,lng), then ?q=, then the place name. */
    private static function placeQuery(string $url, string $path): ?string
    {
        if (preg_match('/!3d(-?[\d.]+)!4d(-?[\d.]+)/', $url, $m)) {
            return "{$m[1]},{$m[2]}";
        }
        if (preg_match('/@(-?[\d.]+),(-?[\d.]+)/', $url, $m)) {
            return "{$m[1]},{$m[2]}";
        }

        parse_str((string) parse_url($url, PHP_URL_QUERY), $params);
        if (! empty($params['q']) && is_string($params['q'])) {
            return rawurlencode($params['q']);
        }

        if (preg_match('#^/maps/(?:place|search)/([^/@]+)#', $path, $m)) {
            return rawurlencode(urldecode(str_replace('+', ' ', $m[1])));
        }

        return null;
    }
}

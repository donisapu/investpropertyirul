<?php

use App\Support\MapEmbed;

/*
 * Admins paste whatever Google Maps gives them. Google only lets /maps/embed (or output=embed)
 * URLs into an iframe; share links and place URLs render a blank box. MapEmbed turns each input
 * into an embeddable URL plus a link to open the place in Google Maps.
 */

it('keeps an embed URL and an iframe snippet as they are', function (string $input) {
    expect(MapEmbed::fromInput($input))->toBe([
        'embed_url' => 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3946.1!2d115.26!3d-8.50!2m3',
        'open_url' => 'https://www.google.com/maps?q=-8.50,115.26',
    ]);
})->with([
    'url' => 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3946.1!2d115.26!3d-8.50!2m3',
    'iframe' => '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3946.1!2d115.26!3d-8.50!2m3" width="600" height="450"></iframe>',
]);

it('embeds a place URL at its pin, not the map centre', function () {
    $place = 'https://www.google.com/maps/place/Lokale+Pererenan/@-8.634928,115.0930763,14z/data=!4m9!3m8!1s0x2dd2:0x7d7f!8m2!3d-8.634928!4d115.1311851!16s%2Fg%2F11ygg8yxp_?entry=tts';

    expect(MapEmbed::fromInput($place))->toBe([
        'embed_url' => 'https://maps.google.com/maps?q=-8.634928,115.1311851&z=16&output=embed',
        'open_url' => $place,
    ]);
});

it('falls back to the map centre, then the place name', function () {
    expect(MapEmbed::fromInput('https://www.google.com/maps/place/Villa+M+Bali/@-8.6516505,115.15,17z'))
        ->toBe([
            'embed_url' => 'https://maps.google.com/maps?q=-8.6516505,115.15&z=16&output=embed',
            'open_url' => 'https://www.google.com/maps/place/Villa+M+Bali/@-8.6516505,115.15,17z',
        ])
        ->and(MapEmbed::fromInput('www.google.com/maps/place/Villa+M+Bali'))
        ->toBe([
            'embed_url' => 'https://maps.google.com/maps?q=Villa%20M%20Bali&z=16&output=embed',
            'open_url' => 'https://www.google.com/maps/place/Villa+M+Bali',
        ]);
});

it('cannot embed an unresolved short link but still links to it', function () {
    expect(MapEmbed::fromInput('https://maps.app.goo.gl/LYow2niMQfH93FBEA'))->toBe([
        'embed_url' => null,
        'open_url' => 'https://maps.app.goo.gl/LYow2niMQfH93FBEA',
    ]);
});

it('ignores empty input and anything that is not Google Maps', function (?string $input) {
    expect(MapEmbed::fromInput($input))->toBeNull();
})->with([
    'null' => null,
    'blank' => '  ',
    'other site' => 'https://evil.example/maps/embed?pb=1',
    'javascript' => 'javascript:alert(1)',
    'lookalike host' => 'https://www.google.com.evil.example/maps/embed?pb=1',
]);

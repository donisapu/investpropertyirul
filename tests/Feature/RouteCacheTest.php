<?php

use Illuminate\Support\Facades\Artisan;

/*
 * Production deploys run `php artisan route:cache`; it refuses two routes with one name. The
 * release on 2026-12-01 failed on a duplicate `verification.verify`.
 */
it('can cache the routes', function () {
    expect(Artisan::call('route:cache'))->toBe(0);
    Artisan::call('route:clear');
});

<?php

/*
|--------------------------------------------------------------------------
| Product features
|--------------------------------------------------------------------------
|
| gainproperties.id runs on Sale (property-for-sale) and Auction only.
| Investment (lots) and Crowdfunding stay in the code but are hidden:
| their public pages, user payment routes, admin menus and landing copy
| answer 404 / disappear while the flag is off. Turn a flag back on to
| bring the product back without reverting code.
|
| Both default to off. Read via App\Support\Features, not config() directly.
|
*/

return [
    'investment' => (bool) env('FEATURE_INVESTMENT', false),
    'crowdfunding' => (bool) env('FEATURE_CROWDFUNDING', false),

    // Online auctions (deposit, bidding, settlement through Xendit). Off until the client has
    // the licence (open auctions go through KPKNL): auction pages send buyers to WhatsApp.
    'auction_online' => (bool) env('FEATURE_AUCTION_ONLINE', false),

    // Trust claims on the public pages. Off until the client can back them with real partners,
    // registration numbers and figures (client's decision, 29 Dec 2026).
    'partners' => (bool) env('FEATURE_PARTNERS', false),
    'certifications' => (bool) env('FEATURE_CERTIFICATIONS', false),
    'stats' => (bool) env('FEATURE_STATS', false),
];

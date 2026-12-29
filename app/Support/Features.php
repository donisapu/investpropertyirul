<?php

namespace App\Support;

use InvalidArgumentException;

/**
 * Product feature flags (config/features.php).
 *
 * Investment and Crowdfunding are hidden on gainproperties.id until the
 * client brings them back. Every place that shows or serves them asks here.
 */
final class Features
{
    public const INVESTMENT = 'investment';

    public const CROWDFUNDING = 'crowdfunding';

    /** Deposit, bidding and settlement on the website. Off: auctions are handled over WhatsApp. */
    public const AUCTION_ONLINE = 'auction_online';

    /** Partner logos, Komdigi/KAN badges and homepage figures. Off until the client has proof. */
    public const PARTNERS = 'partners';

    public const CERTIFICATIONS = 'certifications';

    public const STATS = 'stats';

    public const ALL = [
        self::INVESTMENT,
        self::CROWDFUNDING,
        self::AUCTION_ONLINE,
        self::PARTNERS,
        self::CERTIFICATIONS,
        self::STATS,
    ];

    public static function enabled(string $feature): bool
    {
        if (! in_array($feature, self::ALL, true)) {
            throw new InvalidArgumentException("Unknown feature [{$feature}].");
        }

        return (bool) config("features.{$feature}", false);
    }

    /** True when at least one investing product (lots or crowdfunding) is on. */
    public static function investing(): bool
    {
        return self::enabled(self::INVESTMENT) || self::enabled(self::CROWDFUNDING);
    }

    /** @return array<string, bool> shared with the frontend as `features`. */
    public static function toArray(): array
    {
        return collect(self::ALL)->mapWithKeys(fn ($f) => [$f => self::enabled($f)])->all();
    }
}

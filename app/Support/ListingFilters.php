<?php

namespace App\Support;

use App\Enums\PropertyType;
use Illuminate\Http\Request;

/**
 * The filters on /property-for-sale, read from the query string. A value the page does not
 * understand (a hand-edited URL, an old link) is dropped instead of answering with an error.
 */
final class ListingFilters
{
    public const CATEGORIES = ['sale', 'auction'];

    public function __construct(
        public readonly ?string $search = null,
        public readonly ?string $location = null,
        public readonly ?PropertyType $type = null,
        public readonly ?string $category = null,
        public readonly ?int $minPrice = null,
        public readonly ?int $maxPrice = null,
    ) {}

    public static function fromRequest(Request $request): self
    {
        $text = fn (string $key) => ($v = mb_substr(trim((string) $request->query($key, '')), 0, 100)) === '' ? null : $v;
        $price = fn (string $key) => ctype_digit((string) $request->query($key)) ? (int) $request->query($key) : null;
        $category = $request->query('listing_category');

        return new self(
            search: $text('search'),
            location: $text('location'),
            type: is_string($request->query('type')) ? PropertyType::tryFrom($request->query('type')) : null,
            category: in_array($category, self::CATEGORIES, true) ? $category : null,
            minPrice: $price('min_price'),
            maxPrice: $price('max_price'),
        );
    }

    public function includes(string $category): bool
    {
        return $this->category === null || $this->category === $category;
    }
}

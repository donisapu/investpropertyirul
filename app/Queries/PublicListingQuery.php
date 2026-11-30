<?php

namespace App\Queries;

use App\Http\Resources\Public\ListingCardResource;
use App\Models\PropertyAuction;
use App\Models\PropertyConsignment;
use App\Support\ListingFilters;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

/**
 * /property-for-sale: active sale listings and open auctions in one list, newest first.
 *
 * Filtering, ordering and paging happen in the database on a UNION of the two tables (only ids
 * and the sort key), then the rows on the page are loaded with their property and photos.
 * Each page is stable, so page 2 never repeats page 1.
 */
class PublicListingQuery
{
    public function paginate(ListingFilters $filters, int $perPage = 9): LengthAwarePaginator
    {
        $parts = [];
        if ($filters->includes('sale')) {
            $parts[] = $this->keys(PropertyConsignment::query()->forSale(), 'property_consignments', 'property_value', 'sale', $filters);
        }
        if ($filters->includes('auction')) {
            $parts[] = $this->keys(PropertyAuction::query()->openToBuyers(), 'property_auctions', 'open_bid', 'auction', $filters);
        }

        $union = array_shift($parts);
        foreach ($parts as $part) {
            $union->unionAll($part);
        }

        $page = DB::query()->fromSub($union, 'listings')
            ->orderByDesc('listed_at')->orderByDesc('listing_id')->orderBy('listing_category')
            ->paginate($perPage)
            ->withQueryString();

        return $this->hydrate($page);
    }

    /** One part of the UNION: listing id, category and sort key of every row that passes the filters. */
    private function keys(Builder $listings, string $table, string $priceColumn, string $category, ListingFilters $f)
    {
        $query = $listings->toBase()
            ->join('properties', 'properties.id', '=', "{$table}.property_id")
            ->select(["{$table}.id as listing_id", DB::raw("'{$category}' as listing_category"), "{$table}.created_at as listed_at"]);

        if ($f->search !== null) {
            $query->where(fn ($q) => $q
                ->whereRaw('LOWER(properties.property_name) LIKE ?', [self::contains($f->search)])
                ->orWhereRaw('LOWER(properties.property_location) LIKE ?', [self::contains($f->search)]));
        }
        if ($f->location !== null) {
            $query->whereRaw('LOWER(properties.property_location) LIKE ?', [self::contains($f->location)]);
        }
        if ($f->type !== null) {
            $query->where('properties.property_type', $f->type->value);
        }
        if ($f->minPrice !== null) {
            $query->where("{$table}.{$priceColumn}", '>=', $f->minPrice);
        }
        if ($f->maxPrice !== null) {
            $query->where("{$table}.{$priceColumn}", '<=', $f->maxPrice);
        }

        return $query;
    }

    /** Case-insensitive on pgsql too (its LIKE is case-sensitive); the visitor's % and _ are literal. */
    private static function contains(string $text): string
    {
        return '%'.addcslashes(mb_strtolower($text), '%_\\').'%';
    }

    private function hydrate(LengthAwarePaginator $page): LengthAwarePaginator
    {
        $ids = collect($page->items())->groupBy('listing_category')->map->pluck('listing_id');

        $models = [
            'sale' => PropertyConsignment::with('property.images')
                ->withExists(['bookings as is_booked' => fn ($q) => $q->holding()])
                ->findMany($ids->get('sale', []))->keyBy('id'),
            'auction' => PropertyAuction::with('property.images')->findMany($ids->get('auction', []))->keyBy('id'),
        ];

        return $page->through(fn ($row) => ListingCardResource::make($models[$row->listing_category][$row->listing_id])->resolve());
    }
}

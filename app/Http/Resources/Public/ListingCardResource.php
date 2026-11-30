<?php

namespace App\Http\Resources\Public;

use App\Models\PropertyAuction;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A card on /property-for-sale. Sale listings and auctions send the same keys; the ones that
 * belong to the other kind are null.
 *
 * @mixin \App\Models\PropertyConsignment|\App\Models\PropertyAuction
 */
class ListingCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $auction = $this->resource instanceof PropertyAuction;
        $property = $this->property;

        return [
            'id' => $this->property_id,
            'listing_id' => $this->id,
            'listing_category' => $auction ? 'auction' : 'sale',
            'name' => $property?->property_name ?? '-',
            'loc' => $property?->property_location ?? '-',
            'price' => (int) ($auction ? $this->open_bid : $this->property_value),
            'ownership' => $auction ? 'Auction / '.$this->type_label : $this->ownership,
            'lease_term' => $auction || $this->lease_term === null ? null : (int) $this->lease_term,
            'type' => $property?->property_type,
            'status' => $this->status,
            'auction_type' => $auction ? $this->type : null,
            'booked' => ! $auction && (bool) $this->is_booked,
            'booking_fee_percent' => $auction ? null : $this->booking_fee_percent,
            'specs' => [
                'bedroom' => (int) ($property?->bedroom ?? 0),
                'bathroom' => (int) ($property?->bathroom ?? 0),
                'area' => ($property?->building_area ?? 0).'sqm',
            ],
            'image' => $property?->images->first()?->thumb_url,
        ];
    }
}

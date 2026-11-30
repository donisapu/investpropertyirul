<?php

namespace App\Http\Resources\Public;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * An auction on /auctions. Only what the card shows: no follow-up contacts, terms or winner.
 *
 * @mixin \App\Models\PropertyAuction
 */
class AuctionCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            ...self::auctionFields($this->resource),
            'property' => [
                'property_name' => $this->property?->property_name,
                'property_location' => $this->property?->property_location,
                'bedroom' => $this->property?->bedroom,
                'bathroom' => $this->property?->bathroom,
                'land_area' => $this->property?->land_area,
                'images' => ImageResource::collection($this->property?->images ?? [])->resolve(),
            ],
        ];
    }

    /** @param \App\Models\PropertyAuction $auction */
    public static function auctionFields($auction): array
    {
        return [
            'id' => $auction->id,
            'status' => $auction->status,
            'type' => $auction->type,
            'type_label' => $auction->type_label,
            'open_bid' => $auction->open_bid,
            'bid_increment' => $auction->bid_increment,
            'market_value' => $auction->market_value,
            'date_start' => $auction->date_start,
            'date_finish' => $auction->date_finish,
        ];
    }
}

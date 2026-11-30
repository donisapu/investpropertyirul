<?php

namespace App\Http\Resources\Public;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The auction on /auctions/{id}. Bids, deposits and the follow-up contacts are not here: what a
 * visitor may see of those comes from AuctionService::stateFor (the `participation` prop).
 *
 * @mixin \App\Models\PropertyAuction
 */
class AuctionDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $property = $this->property;

        return [
            ...AuctionCardResource::auctionFields($this->resource),
            'property' => $property === null ? null : [
                'property_name' => $property->property_name,
                'property_location' => $property->property_location,
                'property_type' => $property->property_type,
                'bedroom' => $property->bedroom,
                'bathroom' => $property->bathroom,
                'land_area' => $property->land_area,
                'building_area' => $property->building_area,
                'detail' => $property->detail,
                'timeline' => $property->timeline,
                'market' => $property->market,
                'map' => $property->map,
                'images' => ImageResource::collection($property->images)->resolve(),
                'documents' => $property->documents->map(fn ($doc) => [
                    'document_name' => $doc->document_name,
                    'url' => $doc->url,
                ])->all(),
            ],
        ];
    }
}

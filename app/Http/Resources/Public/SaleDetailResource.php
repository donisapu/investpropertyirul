<?php

namespace App\Http\Resources\Public;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The listing on /property-for-sale/{id}.
 *
 * @mixin \App\Models\PropertyConsignment
 */
class SaleDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $property = $this->property;

        return [
            'id' => $property->id,
            'consignment_id' => $this->id,
            'name' => $property->property_name,
            'loc' => $property->property_location,
            'detail' => $property->detail,
            'specs' => [
                'bedroom' => $property->bedroom,
                'bathroom' => $property->bathroom,
                'area' => $property->building_area.'sqm',
                'land_area' => $property->land_area.'sqm',
                'type' => $property->property_type,
            ],
            'financials' => [
                'price' => $this->property_value,
                'ownership' => $this->ownership,
                'lease_term' => $this->lease_term,
                'market_price' => $this->market_value,
            ],
            'images' => $property->images->map(fn ($img) => $img->url)->all(),
            'main_image' => $property->images->first()?->url,
            'documents' => $property->documents->map(fn ($doc) => ['name' => $doc->document_name, 'url' => $doc->url])->all(),
            'map' => $property->map,
        ];
    }
}

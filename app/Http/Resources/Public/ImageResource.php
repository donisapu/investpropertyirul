<?php

namespace App\Http\Resources\Public;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\PropertyImage */
class ImageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['url' => $this->url, 'thumb_url' => $this->thumb_url];
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Support\MapEmbed;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class Properties extends Model
{
    use HasFactory;

    protected $table = 'properties';

    protected $fillable = [
        'property_name',
        'property_location',
        'bedroom',
        'bathroom',
        'property_type',
        'land_area',
        'building_area',
        'listing_url',
        'detail',
        'market',
        'timeline',
        'map_url',
    ];

    protected $casts = [
        'detail' => \App\Casts\SafeHtml::class,
        'market' => \App\Casts\SafeHtml::class,
        'timeline' => \App\Casts\SafeHtml::class,
    ];

    /** `map` = {embed_url, open_url} ready for the public pages; `map_url` stays what the admin saved. */
    protected $appends = ['map'];

    protected function map(): Attribute
    {
        return Attribute::get(fn () => MapEmbed::fromInput($this->map_url));
    }

    public function images()
    {
        return $this->hasMany(PropertyImage::class, 'property_id');
    }

    public function documents()
    {
        return $this->hasMany(PropertyDocument::class, 'property_id');
    }

    public function investment()
    {
        return $this->hasOne(PropertyInvestment::class, 'property_id');
    }

    public function crowdfunding()
    {
        return $this->hasOne(PropertyCrowdfunding::class, 'property_id');
    }
}

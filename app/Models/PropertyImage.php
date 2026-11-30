<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use App\Support\Media;

class PropertyImage extends Model
{
    use HasFactory;

    protected $fillable = [
        'image_url',
        'property_id',
    ];

    /** Public URLs (large / thumb WebP copy when made, else the original); `image_url` stays the raw disk path. */
    protected $appends = ['url', 'thumb_url'];

    protected function url(): Attribute
    {
        return Attribute::get(fn () => Media::url($this->image_url, 'large'));
    }

    protected function thumbUrl(): Attribute
    {
        return Attribute::get(fn () => Media::url($this->image_url, 'thumb'));
    }
}

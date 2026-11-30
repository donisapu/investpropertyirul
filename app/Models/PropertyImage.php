<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class PropertyImage extends Model
{
    use HasFactory;

    protected $fillable = [
        'image_url',
        'property_id',
    ];

    /** Public URL of the stored file; `image_url` stays the raw disk path. */
    protected $appends = ['url'];

    protected function url(): Attribute
    {
        return Attribute::get(fn () => $this->image_url ? Storage::url($this->image_url) : null);
    }
}

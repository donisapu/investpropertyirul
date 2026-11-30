<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Support\Media;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class SliderImage extends Model
{
    use HasFactory;
    protected $fillable = [
        'image_path',
    ];

    /** `large_url`: the large WebP copy of `image_path` when made, else the original. */
    protected $appends = ['large_url'];

    protected function largeUrl(): Attribute
    {
        return Attribute::get(fn () => Media::url($this->image_path, 'large'));
    }
}

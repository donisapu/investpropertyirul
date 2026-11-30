<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Support\Media;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class Landmark extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'distance',
        'image_path',
    ];

    /** `thumb_url`: the thumb WebP copy of `image_path` when made, else the original. */
    protected $appends = ['thumb_url'];

    protected function thumbUrl(): Attribute
    {
        return Attribute::get(fn () => Media::url($this->image_path, 'thumb'));
    }
}

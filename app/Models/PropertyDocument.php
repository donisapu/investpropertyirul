<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class PropertyDocument extends Model
{
    use HasFactory;

    protected $fillable = [
        'document_name',
        'document_url',
        'property_id',
    ];

    /** Public URL of the stored file; `document_url` stays the raw disk path. */
    protected $appends = ['url'];

    protected function url(): Attribute
    {
        return Attribute::get(fn () => $this->document_url ? Storage::url($this->document_url) : null);
    }
}

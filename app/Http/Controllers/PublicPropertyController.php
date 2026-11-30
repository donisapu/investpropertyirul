<?php

namespace App\Http\Controllers;

use App\Models\Properties;
use App\Models\PropertyAuction;
use App\Models\PropertyConsignment;

/**
 * /properties/{id} is an old URL. A property is only public through a live listing, so send the
 * visitor there (sale first, then auction) and 404 otherwise.
 */
class PublicPropertyController extends Controller
{
    public function show(Properties $property)
    {
        $listing = PropertyConsignment::where('property_id', $property->id)->where('status', 'active')->latest('id')->first();
        if ($listing) {
            return redirect()->route('property-for-sale.show', $listing->id);
        }

        $auction = PropertyAuction::where('property_id', $property->id)->whereIn('status', ['upcoming', 'active'])->latest('id')->first();
        if ($auction) {
            return redirect()->route('auctions.show', $auction->id);
        }

        abort(404);
    }
}

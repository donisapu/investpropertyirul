<?php

namespace App\Http\Controllers;

use App\Enums\PropertyType;
use App\Http\Resources\Public\SaleDetailResource;
use App\Models\PropertyConsignment;
use App\Models\WebsiteSetting;
use App\Queries\PublicListingQuery;
use App\Services\Sale\SaleBookingService;
use App\Support\ListingFilters;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicPropertyConsignmentController extends Controller
{
    /** Sale listings and open auctions, filtered and paged. */
    public function index(Request $request, PublicListingQuery $listings): Response
    {
        return Inertia::render('PropertyForSale/Index', [
            'properties' => $listings->paginate(ListingFilters::fromRequest($request)),
            'settings' => WebsiteSetting::getSettings(),
            'propertyTypes' => PropertyType::options(),
        ]);
    }

    public function show(int $id, SaleBookingService $bookings): Response
    {
        $consignment = PropertyConsignment::with(['property.images', 'property.documents'])
            ->whereHas('property')
            ->findOrFail($id);

        return Inertia::render('PropertyForSale/Show', [
            'property' => SaleDetailResource::make($consignment)->resolve(),
            'settings' => WebsiteSetting::getSettings(),
            'booking' => $bookings->stateFor($consignment, auth()->user()),
        ]);
    }
}

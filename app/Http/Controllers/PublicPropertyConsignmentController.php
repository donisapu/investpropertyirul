<?php

namespace App\Http\Controllers;

use App\Enums\PropertyType;
use App\Http\Resources\Public\SaleDetailResource;
use App\Models\PropertyConsignment;
use App\Queries\PublicListingQuery;
use App\Services\Sale\SaleBookingService;
use App\Support\ListingFilters;
use Illuminate\Http\RedirectResponse;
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
            'propertyTypes' => PropertyType::options(),
        ]);
    }

    public function show(int $id, SaleBookingService $bookings): Response
    {
        $consignment = $this->find($id);

        return Inertia::render('PropertyForSale/Show', [
            'property' => SaleDetailResource::make($consignment)->resolve(),
            'booking' => $bookings->stateFor($consignment, auth()->user()),
        ]);
    }

    /** The booking fee order, open to guests. A property that cannot be booked now goes back to its page. */
    public function checkout(int $id, SaleBookingService $bookings): Response|RedirectResponse
    {
        $consignment = $this->find($id);
        $booking = $bookings->stateFor($consignment, auth()->user());

        if (! in_array($booking['state'], ['available', 'mine_expired', 'mine_cancelled'], true)) {
            // A rejected payment lands here first: keep its error for the property page.
            session()->reflash();

            return redirect()->route('property-for-sale.show', $id);
        }

        return Inertia::render('PropertyForSale/Checkout', [
            'property' => SaleDetailResource::make($consignment)->resolve(),
            'booking' => $booking,
        ]);
    }

    private function find(int $id): PropertyConsignment
    {
        return PropertyConsignment::with(['property.images', 'property.documents'])
            ->whereHas('property')
            ->findOrFail($id);
    }
}

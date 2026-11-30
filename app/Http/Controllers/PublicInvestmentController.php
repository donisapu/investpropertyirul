<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Models\InvestmentPortfolio;
use App\Models\PropertyInvestment;
use App\Models\WebsiteSetting;
use App\Models\Partner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class PublicInvestmentController extends Controller
{
    /**
     * Show the investment properties page.
     */
    public function index(Request $request)
    {
        $properties = PropertyInvestment::with(['property.images'])->where('status', '!=', 'Draft')->paginate(9);

        /** @var \Illuminate\Pagination\LengthAwarePaginator $properties */
        $properties->through(function ($investment) {
            $image = $investment->property->images->first();
            return [
                'id' => $investment->property_id,
                'investment_id' => $investment->id,
                'name' => $investment->property->property_name,
                'loc' => $investment->property->property_location,
                'roi' => $investment->rental_yield + $investment->appreciation_rate . '%',
                'roi_period' => $investment->roi_period_months, // Placeholder
                'progress' => $investment->total_lot > 0 ? ($investment->sold_lot / $investment->total_lot) * 100 : 0,
                'tokens' => number_format($investment->total_lot - $investment->sold_lot),
                'sold' => $investment->status === 'sold' || ($investment->total_lot - $investment->sold_lot) <= 0,
                'specs' => [
                    'bedroom' => $investment->property->bedroom,
                    'bathroom' => $investment->property->bathroom,
                    'area' => $investment->property->building_area . 'sqm',
                ],

                'image' => $investment->property->images->first() ? Storage::url($investment->property->images->first()->image_url) : null,
                // 'image' => $image ? asset($image->image_url) : null,
            ];
        });

        $settings = WebsiteSetting::getSettings();

        return Inertia::render('Investments/Index', compact('properties', 'settings'));
    }

    /**
     * Show the investment property detail page.
     */
    public function show($id)
    {
        $investment = PropertyInvestment::with(['property.images'])->where('property_id', $id)->where('status', '!=', 'Draft')->firstOrFail();

        $property = [
            'id' => $investment->property->id,
            'name' => $investment->property->property_name,
            'loc' => $investment->property->property_location,
            'detail' => $investment->property->detail,
            'market' => $investment->property->market,
            'timeline' => $investment->property->timeline,
            'listing_url' => $investment->property->listing_url,
            'specs' => [
                'bedroom' => $investment->property->bedroom,
                'bathroom' => $investment->property->bathroom,
                'area' => $investment->property->building_area . 'sqm',
                'type' => $investment->property->property_type,
            ],
            'financials' => [
                'price' => $investment->property_value,
                'price_per_token' => $investment->price_perlot,
                'total_tokens' => $investment->total_lot,
                'tokens_left' => $investment->total_lot - $investment->sold_lot,
                'progress' => $investment->total_lot > 0 ? ($investment->sold_lot / $investment->total_lot) * 100 : 0,
                'irr' => $investment->rental_yield + $investment->appreciation_rate . '%',
                'ery' => $investment->estimated_roi . '%',
                'roi_period' => $investment->roi_period_months,
                'min_investment' => $investment->price_perlot,
                'asset_price' => $investment->asset_price,
                'investment_value' => $investment->total_investment_value,
                'property_upgrades' => $investment->property_upgrades,
                'notary_fee' => $investment->notary_fee,
                'platform_fee' => $investment->platform_fee,
                'rental_yield' => $investment->rental_yield . '%',
                'appreciation_rate' => $investment->appreciation_rate . '%'
            ],
            'images' => $investment->property->images->map(function ($img) {
                return Storage::url($img->image_url);
            }),
            // 'images' => $investment->property->images->map(function ($img) {
            //     return asset($img->image_url);
            // }),
            'main_image' => $investment->property->images->first() ? Storage::url($investment->property->images->first()->image_url) : null,
            // 'main_image' => $investment->property->images->first()
            //     ? asset($investment->property->images->first()->image_url)
            //     : null,
            'sold' => $investment->status === 'sold' || ($investment->total_lot - $investment->sold_lot) <= 0,
            'map_url' => $investment->property->map_url,
            'map' => $investment->property->map,
            'documents' => $investment->property->documents->map(function ($doc) {
                return [
                    'name' => $doc->document_name,
                    'url' => Storage::url($doc->document_url),
                ];
            }),
        ];
        $settings = WebsiteSetting::getSettings();
        return Inertia::render('Investments/Show', compact('property', 'settings'));
    }

    public function purchase(Request $request, $id)
    {
        $investment = PropertyInvestment::with(['property.images'])->where('property_id', $id)->where('status', '!=', 'Draft')->firstOrFail();

        // 1. Cek campaign aktif berdasarkan request query
        $discountPercent = 0;
        $campaignData = null;

        $campaign = Campaign::discountFor($request->query('campaign_id'), $investment);

        if ($campaign) {
            $discountPercent = (float) $campaign->discount_percent;
            $campaignData = [
                'id' => $campaign->id,
                'title' => $campaign->title,
                'discount_percent' => $discountPercent,
            ];
        }

        // 2. Kalkulasi harga asli & harga diskon
        $originalPricePerLot = (float) $investment->price_per_lot;
        $discountedPricePerLot = $originalPricePerLot;

        if ($campaign) {
            $discountedPricePerLot = $campaign->discountedPrice($originalPricePerLot);
        }

        // Same bounds as PaymentController::payInvestment.
        $remaining = $investment->availableLots(); // minus lots held by pending invoices
        $maxLot = $investment->max_lot_size > 0 ? min($investment->max_lot_size, $remaining) : $remaining;

        $property = [
            'id' => $investment->property->id,
            'name' => $investment->property->property_name,
            'loc' => $investment->property->property_location,
            'detail' => $investment->property->detail,
            'financial' => $investment->property->financial,
            'market' => $investment->property->market,
            'timeline' => $investment->property->timeline,
            'specs' => [
                'bedroom' => $investment->property->bedroom,
                'bathroom' => $investment->property->bathroom,
                'area' => $investment->property->building_area . 'sqm',
                'type' => $investment->property->property_type,
            ],
            'financials' => [
                'price' => $investment->total_investment_value,
                'price_per_lot' => $originalPricePerLot,
                'discounted_price_per_lot' => $discountedPricePerLot,
                'discount_percent' => $discountPercent,
                'min_lot' => $investment->min_lot_size,
                'max_lot' => $maxLot,
                'is_open' => $investment->status === 'Open' && $remaining > 0,
                'total_tokens' => $investment->total_lot,
                'tokens_left' => $investment->total_lot - $investment->sold_lot,
                'progress' => $investment->total_lot > 0 ? round(($investment->sold_lot / $investment->total_lot) * 100) : 0,
                'irr' => $investment->projected_roi . '%',
                'ery' => $investment->projected_roi . '%',
                'roi_period' => $investment->roi_period_months,
                'min_investment' => $discountedPricePerLot * $investment->min_lot_size,
            ],
            'campaign' => $campaignData, // Data campaign jika ada
            'images' => $investment->property->images->map(function ($img) {
                return Storage::url($img->image_url);
            }),
            'main_image' => $investment->property->images->first() ? Storage::url($investment->property->images->first()->image_url) : null,
            'sold' => $investment->status === 'Finished' || ($investment->total_lot - $investment->sold_lot) <= 0,
            'map_url' => $investment->property->map_url,
            'map' => $investment->property->map,
        ];

        $settings = WebsiteSetting::getSettings();
        return Inertia::render('Investments/Purchase', compact('property', 'settings'));
    }

    public function sell($id)
    {
        $investment = PropertyInvestment::with(['property.images'])->where('property_id', $id)->firstOrFail();
        $portfolio = InvestmentPortfolio::where('user_id', Auth::id())
            ->where('investment_id', $investment->id)
            ->firstOrFail();
        $property = [
            'id' => $investment->property->id,
            'name' => $investment->property->property_name,
            'loc' => $investment->property->property_location,
            'detail' => $investment->property->detail,
            'financial' => $investment->property->financial,
            'market' => $investment->property->market,
            'timeline' => $investment->property->timeline,
            'specs' => [
                'bedroom' => $investment->property->bedroom,
                'bathroom' => $investment->property->bathroom,
                'area' => $investment->property->building_area . 'sqm',
                'type' => $investment->property->property_type,
            ],
            'financials' => [
                'price' => $investment->property_value,
                'price_per_lot' => $investment->price_per_lot,
                'min_lot' => $investment->min_lot_size,
                'total_tokens' => $investment->total_lot,
                'tokens_left' => $investment->total_lot - $investment->sold_lot,
                'progress' => $investment->total_lot > 0 ? round(($investment->sold_lot / $investment->total_lot) * 100) : 0,
                'irr' => $investment->estimated_roi . '%',
                'ery' => $investment->estimated_roi . '%',
                'roi_period' => $investment->roi_period,
                'min_investment' => $investment->price_perlot,
            ],
            'images' => $investment->property->images->map(function ($img) {
                return Storage::url($img->image_url);
            }),
            // 'images' => $investment->property->images->map(function ($img) {
            //     return asset($img->image_url);
            // }),
            'main_image' => $investment->property->images->first() ? Storage::url($investment->property->images->first()->image_url) : null,
            // 'main_image' => $investment->property->images->first()
            //     ? asset($investment->property->images->first()->image_url)
            //     : null,
            'sold' => $investment->status === 'sold' || ($investment->total_lot - $investment->sold_lot) <= 0,
            'map_url' => $investment->property->map_url,
            'map' => $investment->property->map,
            'portfolio' => [
                'lot_held' => $portfolio->total_lot,
            ],
        ];
        $settings = WebsiteSetting::getSettings();
        $campaigns = Campaign::active()->get();

        return Inertia::render('Investments/Sell', compact('property', 'settings', 'campaigns'));
    }
}

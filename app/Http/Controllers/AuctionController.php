<?php

namespace App\Http\Controllers;

use App\Http\Resources\Public\AuctionCardResource;
use App\Http\Resources\Public\AuctionDetailResource;
use App\Models\PropertyAuction;
use App\Models\WebsiteSetting;
use App\Services\Auction\AuctionRejected;
use App\Services\Auction\AuctionService;
use App\Services\WhatsApp\FollowUpLink;
use App\Support\Features;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class AuctionController extends Controller
{
    public function index()
    {
        $auctions = PropertyAuction::with(['property.images'])
            ->listed()
            ->orderByOpenFirst()
            ->orderBy('date_start')
            ->orderBy('id')
            ->paginate(9)
            ->through(fn (PropertyAuction $auction) => AuctionCardResource::make($auction)->resolve());

        return Inertia::render('Auctions/Index', [
            'auctions' => $auctions,
            'settings' => WebsiteSetting::getSettings(),
        ]);
    }

    public function show($id, AuctionService $auctions, FollowUpLink $whatsapp)
    {
        // Not bids.user: bidders stay anonymous on the public page (C22, see participation.bids).
        $auction = PropertyAuction::with(['property.images', 'property.documents'])
            ->publiclyVisible()
            ->findOrFail($id);

        $settings = WebsiteSetting::getSettings();

        return Inertia::render('Auctions/Show', [
            'auction' => AuctionDetailResource::make($auction)->resolve(),
            'settings' => $settings,
            // Online auctions off: joining goes over WhatsApp (AuctionPanel turns the open states
            // into an inquiry); a deposit or win from before the switch still shows and settles.
            'participation' => $auctions->stateFor($auction, Auth::user()) + (Features::enabled(Features::AUCTION_ONLINE) ? [] : [
                'offline' => true,
                'inquiry' => $whatsapp->auctionInquiry($auction->type_label, (string) $auction->property?->property_name, route('auctions.show', $auction->id)),
            ]),
        ]);
    }

    public function deposit(int $id, AuctionService $auctions)
    {
        return $this->toInvoice(fn () => $auctions->payDeposit($id, Auth::user()), 'deposit');
    }

    public function settle(int $id, AuctionService $auctions)
    {
        return $this->toInvoice(fn () => $auctions->paySettlement($id, Auth::user()), 'settlement');
    }

    public function placeBid(Request $request, int $id, AuctionService $auctions)
    {
        $request->validate(
            ['bid_amount' => ['required', 'integer', 'min:1', 'max:999999999999999']],
            ['bid_amount.*' => 'Masukkan nominal penawaran dalam rupiah, tanpa titik atau koma.'],
        );

        try {
            $auctions->placeBid($id, Auth::user(), (int) $request->input('bid_amount'));
        } catch (AuctionRejected $e) {
            return back()->withErrors(['bid' => $e->getMessage()]);
        }

        return back()->with('success', 'Penawaranmu diterima.');
    }

    private function toInvoice(callable $pay, string $errorKey)
    {
        try {
            return Inertia::location($pay()->invoice_url);
        } catch (AuctionRejected $e) {
            return back()->withErrors([$errorKey => $e->getMessage()]);
        }
    }
}

import { render, screen } from "@testing-library/react";
import SaleIndex from "@/Pages/PropertyForSale/Index";
import SaleShow from "@/Pages/PropertyForSale/Show";
import AuctionIndex from "@/Pages/Auctions/Index";
import AuctionShow from "@/Pages/Auctions/Show";
import { page } from "@/test/inertia";

vi.mock("@inertiajs/react", () => import("@/test/inertia"));
vi.mock("@/Layouts/PublicLayout", () => ({ default: ({ children }) => <main>{children}</main> }));
vi.mock("@/Components/Sale/BookingPanel", () => ({ default: () => <div>booking panel</div> }));
vi.mock("@/Components/Auction/AuctionPanel", () => ({
    default: () => <div>auction panel</div>,
    BidHistory: () => null,
}));

const paged = (data) => ({
    data,
    total: data.length,
    links: [
        { url: null, label: "&laquo; Previous", active: false },
        { url: "/x?page=1", label: "1", active: true },
        { url: null, label: "Next &raquo;", active: false },
    ],
});

const saleCard = {
    id: 1,
    listing_id: 7,
    listing_category: "sale",
    name: "Villa Jual",
    loc: "Ubud",
    price: 1_000_000_000,
    ownership: "Leasehold",
    lease_term: 25,
    type: "Villa",
    status: "active",
    auction_type: null,
    booked: true,
    booking_fee_percent: 2,
    specs: { bedroom: 2, bathroom: 1, area: "90sqm" },
    image: null,
};

const auctionCard = {
    id: 3,
    status: "active",
    type: "cessie",
    type_label: "Cessie",
    open_bid: 500_000_000,
    bid_increment: 5_000_000,
    market_value: 800_000_000,
    date_start: "2026-12-01",
    date_finish: "2026-12-08",
    property: {
        property_name: "Villa Lelang",
        property_location: "Canggu",
        bedroom: 3,
        bathroom: 2,
        land_area: 200,
        images: [],
    },
};

beforeEach(() => {
    page.url = "/property-for-sale";
    page.props = { settings: { whatsapp: "0812", wa_public_button: true } };
});

describe("public listing pages", () => {
    it("lists sale cards with links to their detail page and hero links that filter", () => {
        render(<SaleIndex properties={paged([saleCard])} propertyTypes={[]} />);

        expect(screen.getByRole("link", { name: "Villa Jual" })).toHaveAttribute("href", "/property-for-sale.show/7");
        expect(screen.getByText("Sudah dibooking")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Ikuti Lelang/ })).toHaveAttribute(
            "href",
            "/property-for-sale.index?listing_category=auction",
        );
    });

    it("shows an empty state when nothing matches", () => {
        render(<SaleIndex properties={paged([])} propertyTypes={[]} />);

        expect(screen.getByText("Properti tidak ditemukan")).toBeInTheDocument();
    });

    it("renders the sale description as formatted text, not raw HTML", () => {
        render(
            <SaleShow
                booking={{}}
                property={{
                    id: 1,
                    consignment_id: 7,
                    sold: false,
                    name: "Villa Jual",
                    loc: "Ubud",
                    detail: "<p>Dekat <strong>pantai</strong></p>",
                    specs: { bedroom: 2, bathroom: 1, area: "90sqm", land_area: "120sqm", type: "Villa" },
                    financials: { price: 900, ownership: "SHM", lease_term: null, market_price: 1000 },
                    images: [],
                    documents: [{ name: "SHM.pdf", url: "/d.pdf" }],
                    map: null,
                }}
            />,
        );

        expect(screen.getByText("pantai").tagName).toBe("STRONG");
        expect(screen.queryByText(/<p>/)).toBeNull();
        expect(screen.getByText("Tersedia")).toBeInTheDocument();
    });

    it("lists auctions in the shared card", () => {
        render(<AuctionIndex auctions={paged([auctionCard])} />);

        expect(screen.getByRole("link", { name: "Villa Lelang" })).toHaveAttribute("href", "/auctions.show/3");
        expect(screen.getByText("Rp 500.000.000")).toBeInTheDocument();
    });

    it("marks a finished auction on its card", () => {
        render(<AuctionIndex auctions={paged([{ ...auctionCard, status: "completed" }])} />);

        expect(screen.getByText("Terjual")).toBeInTheDocument();
        expect(screen.getByText(/Lihat Hasil Lelang/)).toBeInTheDocument();
        expect(screen.getByRole("img", { name: "Villa Lelang" })).toHaveClass("grayscale");
    });

    it("shows an auction with its tabs, skipping empty ones", () => {
        render(
            <AuctionShow
                participation={{ bids: [], status: "active" }}
                auction={{
                    ...auctionCard,
                    property: {
                        ...auctionCard.property,
                        property_type: "Villa",
                        building_area: 150,
                        detail: "<p>Lelang</p>",
                        timeline: null,
                        market: null,
                        map: null,
                        documents: [],
                    },
                }}
            />,
        );

        expect(screen.getByRole("tab", { name: "Ringkasan" })).toHaveAttribute("aria-selected", "true");
        expect(screen.queryByRole("tab", { name: "Analisis Pasar" })).toBeNull();
        expect(screen.getByText("Berlangsung")).toBeInTheDocument();
    });
});

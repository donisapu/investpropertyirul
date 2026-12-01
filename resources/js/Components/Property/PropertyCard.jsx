import { Link } from "@inertiajs/react";
import { ArrowRight, Bath, BedDouble, Gavel, MapPin, Maximize2, Tag } from "lucide-react";
import Badge from "@/Components/UI/Badge";
import ImageWithFallback from "@/Components/UI/ImageWithFallback";
import { formatRupiah } from "@/lib/money";

const AUCTION_LABELS = { auction: "Lelang Terbuka", cessie: "Cessie" };

/**
 * Card shape for a listing on /property-for-sale (App\Http\Resources\Public\ListingCardResource).
 * Sale listings and auctions share one shape; `listing_category` tells them apart.
 */
export function fromListing(listing) {
    const auction = listing.listing_category === "auction";

    return {
        href: auction
            ? route("auctions.show", listing.listing_id)
            : route("property-for-sale.show", listing.listing_id),
        auction,
        kind: auction ? (AUCTION_LABELS[listing.auction_type] ?? "Lelang") : "Jual Langsung",
        name: listing.name,
        location: listing.loc,
        image: listing.image,
        priceLabel: auction ? "Harga buka lelang" : "Harga jual",
        price: listing.price,
        note:
            !auction && listing.booking_fee_percent > 0
                ? `Booking fee ${Number(listing.booking_fee_percent).toLocaleString("id-ID")}%`
                : null,
        tags: [
            listing.type,
            listing.ownership === "Leasehold" && listing.lease_term
                ? `Leasehold • ${listing.lease_term} thn`
                : listing.ownership,
        ],
        booked: listing.booked,
        specs: listing.specs,
        cta: auction ? "Lihat Lelang" : "Lihat Detail",
    };
}

/** Listing card: photo with price, name, location, specs and a link to the detail page. */
export default function PropertyCard({ card }) {
    const specs = [
        { icon: BedDouble, label: "Kamar tidur", value: card.specs?.bedroom },
        { icon: Bath, label: "Kamar mandi", value: card.specs?.bathroom },
        { icon: Maximize2, label: "Luas", value: card.specs?.area },
    ].filter((spec) => spec.value !== null && spec.value !== undefined && spec.value !== "");

    return (
        <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-gold-line bg-paper transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_20px_50px_rgba(199,164,92,0.12)]">
            <div className="relative h-56 overflow-hidden bg-cream-sink sm:h-64">
                <ImageWithFallback
                    src={card.image}
                    alt={card.name}
                    className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                        card.status?.finished ? "grayscale" : ""
                    }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    <Badge tone={card.auction ? "dark" : "gold"} icon={card.auction ? Gavel : Tag}>
                        {card.kind}
                    </Badge>
                    {card.booked && <Badge tone="warn">Sudah dibooking</Badge>}
                    {card.status && <Badge tone={card.status.tone}>{card.status.label}</Badge>}
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-cream/80">{card.priceLabel}</p>
                    <p className="text-2xl font-black text-white drop-shadow">{formatRupiah(card.price)}</p>
                    {card.note && <p className="text-[11px] font-bold text-cream/80">{card.note}</p>}
                </div>
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="mb-2 flex flex-wrap gap-x-2 text-xs font-bold text-ink-soft">
                    {card.tags.filter(Boolean).map((tag, i) => (
                        <span key={i} className={i ? "border-l border-gold-edge pl-2" : undefined}>
                            {tag}
                        </span>
                    ))}
                </p>
                <h3 className="mb-1 line-clamp-1 text-lg font-extrabold text-ink group-hover:text-gold-ink">
                    {/* The whole card is the link target; the title carries the accessible name. */}
                    <Link href={card.href} className="after:absolute after:inset-0">
                        {card.name}
                    </Link>
                </h3>
                <p className="mb-5 flex items-center gap-1.5 text-sm text-ink-soft">
                    <MapPin size={14} className="shrink-0 text-gold-ink" aria-hidden="true" />
                    <span className="truncate">{card.location}</span>
                </p>

                {specs.length > 0 && (
                    <ul className="mt-auto flex items-center justify-between border-t border-dashed border-gold-line pt-4">
                        {specs.map(({ icon: Icon, label, value }) => (
                            <li key={label} className="flex items-center gap-2 text-sm font-bold text-ink">
                                <Icon size={16} className="text-ink-soft" aria-hidden="true" />
                                <span className="sr-only">{label}: </span>
                                {value}
                            </li>
                        ))}
                    </ul>
                )}

                <span className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-gold-line bg-cream-deep py-3 text-sm font-extrabold text-ink transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-cream">
                    {card.cta} <ArrowRight size={16} aria-hidden="true" />
                </span>
            </div>
        </article>
    );
}

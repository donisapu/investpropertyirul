import { Head } from "@inertiajs/react";
import { Gavel } from "lucide-react";
import PublicLayout from "@/Layouts/PublicLayout";
import PropertyCard from "@/Components/Property/PropertyCard";
import EmptyState from "@/Components/UI/EmptyState";
import Pagination from "@/Components/UI/Pagination";
import { auctionStatus } from "@/lib/auctionStatus";
import { formatRupiah } from "@/lib/money";

/** Card shape for an auction on /auctions (App\Http\Resources\Public\AuctionCardResource). */
function fromAuction(auction) {
    const property = auction.property ?? {};
    const image = property.images?.[0];
    const opens = auction.date_start
        ? new Date(auction.date_start).toLocaleDateString("id-ID", { dateStyle: "medium" })
        : null;

    const status = auctionStatus(auction.status);

    return {
        href: route("auctions.show", auction.id),
        status,
        auction: true,
        kind: auction.type_label ?? auction.type,
        name: property.property_name,
        location: property.property_location,
        image: image?.thumb_url || image?.url,
        priceLabel: "Harga buka lelang",
        price: auction.open_bid,
        note: auction.bid_increment ? `Kelipatan ${formatRupiah(auction.bid_increment)}` : null,
        tags: [opens && `Mulai ${opens}`],
        specs: {
            bedroom: property.bedroom,
            bathroom: property.bathroom,
            area: property.land_area ? `${property.land_area} m²` : null,
        },
        cta: status.finished ? "Lihat Hasil Lelang" : "Lihat Lelang",
    };
}

/** /auctions: what cessie and property auctions are, then the auctions themselves. */
export default function Auctions({ auctions }) {
    return (
        <PublicLayout>
            <Head title="Lelang & Cessie" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <section className="mb-12 rounded-3xl border border-gold-line bg-paper p-6 sm:p-10">
                    <p className="mb-8 text-center">
                        <span className="rounded-full bg-gold px-4 py-1.5 text-sm font-extrabold text-ink">
                            Situs Lelang / Cessie
                        </span>
                    </p>
                    <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2 md:divide-x md:divide-gold-line">
                        <Explainer title="Apa itu cessie?">
                            <p>
                                Menurut Pasal 613 KUHPerdata, cessie adalah pengalihan piutang atas nama oleh kreditur
                                kepada orang lain, sehingga orang tersebut memperoleh hak untuk menagihnya.
                            </p>
                            <p>
                                Secara sederhana, cessie adalah penggantian orang yang berpiutang lama dengan orang
                                berpiutang baru.
                            </p>
                        </Explainer>
                        <Explainer title="Lelang properti" className="md:pl-10">
                            <p>
                                Kami menghadirkan penjualan properti melalui lelang yang transparan, akuntabel, dan
                                dilindungi hukum, dengan dokumen yang legal.
                            </p>
                            <p>
                                Manfaatkan harga limit yang menarik. Kami memastikan Anda, sebagai calon pembeli,
                                mendapatkan kepastian hak penuh atas properti, melalui proses yang bersih dan sah secara
                                hukum.
                            </p>
                        </Explainer>
                    </div>
                </section>

                <h2 className="mb-5 text-xl font-extrabold text-ink">Lelang tersedia</h2>

                {auctions.data.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                        {auctions.data.map((auction) => (
                            <PropertyCard key={auction.id} card={fromAuction(auction)} />
                        ))}
                    </div>
                ) : (
                    <EmptyState icon={Gavel} title="Belum ada lelang">
                        Lelang properti baru akan tampil di sini. Silakan cek kembali nanti.
                    </EmptyState>
                )}

                <Pagination links={auctions.links} />
            </div>
        </PublicLayout>
    );
}

function Explainer({ title, className = "", children }) {
    return (
        <div className={`space-y-4 text-sm leading-relaxed text-ink-soft sm:text-base ${className}`}>
            <h2 className="text-center text-xl font-black uppercase text-ink">{title}</h2>
            {children}
        </div>
    );
}

import { Head, Link, usePage } from "@inertiajs/react";
import { Bath, Bed, Building2, ChevronRight, Home, MapPin, Maximize, ShieldCheck } from "lucide-react";
import PublicLayout from "@/Layouts/PublicLayout";
import AuctionPanel, { BidHistory } from "@/Components/Auction/AuctionPanel";
import DocumentList from "@/Components/Property/DocumentList";
import LocationMap from "@/Components/Property/LocationMap";
import PriceComparison from "@/Components/Property/PriceComparison";
import PropertyGallery from "@/Components/Property/PropertyGallery";
import RichText from "@/Components/Property/RichText";
import SpecGrid from "@/Components/Property/SpecGrid";
import Badge from "@/Components/UI/Badge";
import Tabs from "@/Components/UI/Tabs";
import { publicWhatsappUrl } from "@/lib/whatsapp";

const STATUS = {
    upcoming: ["Akan dibuka", "warn"],
    active: ["Berlangsung", "success"],
    closed: ["Ditutup", "neutral"],
    awaiting_payment: ["Selesai", "neutral"],
    completed: ["Selesai", "neutral"],
    no_winner: ["Selesai", "neutral"],
    defaulted: ["Selesai", "neutral"],
    cancelled: ["Dibatalkan", "danger"],
    suspended: ["Ditangguhkan", "warn"],
};

const sqm = (value) => (value ? `${value} m²` : null);

/** /auctions/{id}: one auction or cessie, with bidding in AuctionPanel. */
export default function Show({ auction, participation }) {
    const { settings } = usePage().props;
    const property = auction.property;
    const [statusLabel, statusTone] = STATUS[auction.status] ?? [auction.status, "neutral"];
    const documents = property.documents.map((doc) => ({ name: doc.document_name, url: doc.url }));

    return (
        <PublicLayout>
            <Head title={property.property_name} />

            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <nav aria-label="Breadcrumb" className="mb-5 flex items-center text-sm text-ink-soft">
                    <Link href={route("auctions.index")} className="hover:text-gold-ink">
                        Lelang / Cessie
                    </Link>
                    <ChevronRight className="mx-2 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span aria-current="page" className="truncate font-medium text-ink">
                        {property.property_name}
                    </span>
                </nav>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <header>
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                                <Badge tone={statusTone}>{statusLabel}</Badge>
                                <Badge tone="dark">{auction.type_label ?? auction.type}</Badge>
                            </div>
                            <h1 className="mb-2 text-3xl font-black leading-tight text-ink md:text-4xl">
                                {property.property_name}
                            </h1>
                            <p className="flex items-center text-sm font-medium text-ink-soft">
                                <MapPin size={16} className="mr-1.5 text-gold-ink" aria-hidden="true" />
                                {property.property_location}
                            </p>
                        </header>

                        <PropertyGallery images={property.images} name={property.property_name} />

                        <SpecGrid
                            items={[
                                { icon: Bed, label: "Kamar tidur", value: property.bedroom },
                                { icon: Bath, label: "Kamar mandi", value: property.bathroom },
                                { icon: Maximize, label: "Luas tanah", value: sqm(property.land_area) },
                                { icon: Building2, label: "Luas bangunan", value: sqm(property.building_area) },
                                { icon: Home, label: "Jenis", value: property.property_type },
                            ]}
                        />

                        <div className="overflow-hidden rounded-3xl border border-gold-line bg-paper">
                            <Tabs
                                label="Informasi lelang"
                                tabs={[
                                    {
                                        id: "overview",
                                        label: "Ringkasan",
                                        content: (
                                            <div className="space-y-8">
                                                <Section title="Deskripsi">
                                                    <RichText html={property.detail} />
                                                </Section>
                                                {property.timeline && (
                                                    <Section title="Timeline">
                                                        <RichText html={property.timeline} />
                                                    </Section>
                                                )}
                                                <LocationMap map={property.map} />
                                            </div>
                                        ),
                                    },
                                    {
                                        id: "market",
                                        label: "Analisis Pasar",
                                        content: property.market && <RichText html={property.market} />,
                                    },
                                    {
                                        id: "documents",
                                        label: "Dokumen",
                                        content: <DocumentList documents={documents} />,
                                    },
                                ]}
                            />
                        </div>

                        <BidHistory
                            bids={participation.bids}
                            upcoming={participation.status === "upcoming"}
                            opensAt={participation.opens_at}
                        />
                    </div>

                    <aside className="space-y-6">
                        <AuctionPanel
                            p={participation}
                            auctionId={auction.id}
                            typeLabel={auction.type_label ?? "Lelang"}
                            whatsappUrl={publicWhatsappUrl(settings)}
                        />
                        <div className="rounded-3xl border border-gold-line bg-paper p-6 sm:p-8">
                            <PriceComparison
                                price={auction.open_bid}
                                marketValue={auction.market_value}
                                priceLabel="Harga buka lelang"
                            />
                            <p className="mt-8 flex items-center justify-center gap-2 text-xs font-bold text-ink-soft">
                                <ShieldCheck size={14} aria-hidden="true" /> Terverifikasi aman
                            </p>
                        </div>
                    </aside>
                </div>
            </div>
        </PublicLayout>
    );
}

function Section({ title, children }) {
    return (
        <section>
            <h2 className="mb-3 text-lg font-extrabold text-ink">{title}</h2>
            {children}
        </section>
    );
}

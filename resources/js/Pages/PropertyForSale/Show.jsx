import { Head, Link, usePage } from "@inertiajs/react";
import { Bath, Bed, CheckCircle, ChevronRight, Home, Maximize, MapPin, ShieldCheck } from "lucide-react";
import PublicLayout from "@/Layouts/PublicLayout";
import BookingPanel from "@/Components/Sale/BookingPanel";
import DocumentList from "@/Components/Property/DocumentList";
import LocationMap from "@/Components/Property/LocationMap";
import PriceComparison from "@/Components/Property/PriceComparison";
import PropertyGallery from "@/Components/Property/PropertyGallery";
import RichText from "@/Components/Property/RichText";
import SpecGrid from "@/Components/Property/SpecGrid";
import Badge from "@/Components/UI/Badge";
import Tabs from "@/Components/UI/Tabs";
import { publicWhatsappUrl } from "@/lib/whatsapp";

/** /property-for-sale/{id}: one sale listing with booking. */
export default function Show({ property, booking }) {
    const { settings } = usePage().props;
    const { specs, financials } = property;
    const leaseTerm = financials.lease_term ? `${financials.lease_term} tahun` : null;

    return (
        <PublicLayout>
            <Head title={property.name} />

            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <nav aria-label="Breadcrumb" className="mb-5 flex items-center text-sm text-ink-soft">
                    <Link href={route("property-for-sale.index")} className="hover:text-gold-ink">
                        Properti Dijual
                    </Link>
                    <ChevronRight className="mx-2 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span aria-current="page" className="truncate font-medium text-ink">
                        {property.name}
                    </span>
                </nav>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <header>
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                                <Badge tone={property.sold ? "neutral" : "gold"}>
                                    {property.sold ? "Terjual" : "Tersedia"}
                                </Badge>
                                {specs.type && <Badge>{specs.type}</Badge>}
                            </div>
                            <h1 className="mb-2 text-3xl font-black leading-tight text-ink md:text-4xl">
                                {property.name}
                            </h1>
                            <p className="flex items-center text-sm font-medium text-ink-soft">
                                <MapPin size={16} className="mr-1.5 text-gold-ink" aria-hidden="true" />
                                {property.loc}
                            </p>
                        </header>

                        <PropertyGallery images={property.images} name={property.name} />

                        <SpecGrid
                            items={[
                                { icon: Bed, label: "Kamar tidur", value: specs.bedroom },
                                { icon: Bath, label: "Kamar mandi", value: specs.bathroom },
                                { icon: Maximize, label: "Luas bangunan", value: specs.area },
                                { icon: Home, label: "Luas tanah", value: specs.land_area },
                            ]}
                        />

                        <div className="overflow-hidden rounded-3xl border border-gold-line bg-paper">
                            <Tabs
                                label="Informasi properti"
                                tabs={[
                                    {
                                        id: "details",
                                        label: "Detail",
                                        content: (
                                            <div className="space-y-8">
                                                <section>
                                                    <h2 className="mb-3 text-lg font-extrabold text-ink">
                                                        Tentang properti
                                                    </h2>
                                                    <RichText html={property.detail} />
                                                </section>
                                                <SpecGrid
                                                    items={[
                                                        { label: "Kepemilikan", value: financials.ownership },
                                                        { label: "Masa sewa", value: leaseTerm },
                                                    ]}
                                                />
                                                <LocationMap map={property.map} />
                                            </div>
                                        ),
                                    },
                                    {
                                        id: "documents",
                                        label: "Dokumen",
                                        content: <DocumentList documents={property.documents} />,
                                    },
                                ]}
                            />
                        </div>
                    </div>

                    <aside className="lg:col-span-1">
                        <div className="space-y-8 rounded-3xl border border-gold-line bg-paper p-6 sm:p-8 lg:sticky lg:top-24">
                            <div className="space-y-4">
                                <PriceComparison price={financials.price} marketValue={financials.market_price} />
                                <div className="flex flex-wrap gap-2">
                                    {financials.ownership && <Badge>{financials.ownership}</Badge>}
                                    {leaseTerm && <Badge>{leaseTerm}</Badge>}
                                </div>
                            </div>

                            <BookingPanel
                                booking={booking}
                                consignmentId={property.consignment_id}
                                whatsappUrl={publicWhatsappUrl(settings)}
                            />

                            <ul className="space-y-3 border-t border-dashed border-gold-line pt-6 text-sm text-ink-soft">
                                {[
                                    property.loc && `Lokasi: ${property.loc}`,
                                    `${specs.bedroom ?? "-"} kamar tidur, ${specs.bathroom ?? "-"} kamar mandi`,
                                    specs.area && `Luas bangunan ${specs.area}`,
                                ]
                                    .filter(Boolean)
                                    .map((text) => (
                                        <li key={text} className="flex items-start gap-3">
                                            <CheckCircle
                                                size={16}
                                                className="mt-0.5 shrink-0 text-gold-ink"
                                                aria-hidden="true"
                                            />
                                            {text}
                                        </li>
                                    ))}
                            </ul>

                            <p className="flex items-center justify-center gap-2 text-xs font-bold text-ink-soft">
                                <ShieldCheck size={14} aria-hidden="true" /> Terverifikasi aman
                            </p>
                        </div>
                    </aside>
                </div>
            </div>
        </PublicLayout>
    );
}

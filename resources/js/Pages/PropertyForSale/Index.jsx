import { Head, Link } from "@inertiajs/react";
import { Gavel, PackageSearch, SearchX } from "lucide-react";
import PublicLayout from "@/Layouts/PublicLayout";
import ListingFilters, { FILTER_KEYS } from "@/Components/Property/ListingFilters";
import PropertyCard, { fromListing } from "@/Components/Property/PropertyCard";
import EmptyState from "@/Components/UI/EmptyState";
import Pagination from "@/Components/UI/Pagination";
import useQueryFilters from "@/hooks/useQueryFilters";

/** /property-for-sale: sale listings and open auctions, searchable and paged by the server. */
export default function PropertyForSale({ properties, propertyTypes = [] }) {
    const filters = useQueryFilters(FILTER_KEYS, { debounced: "search" });
    const listings = properties.data;

    return (
        <PublicLayout>
            <Head title="Properti Dijual & Lelang" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Hero />

                <ListingFilters filters={filters} propertyTypes={propertyTypes} />

                <div className="mb-5 flex items-baseline justify-between gap-3">
                    <h2 className="text-xl font-extrabold text-ink">Properti tersedia</h2>
                    <p className="text-sm text-ink-soft" aria-live="polite">
                        {properties.total} properti
                    </p>
                </div>

                {listings.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                        {listings.map((listing) => (
                            <PropertyCard
                                key={`${listing.listing_category}-${listing.listing_id}`}
                                card={fromListing(listing)}
                            />
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        icon={SearchX}
                        title="Properti tidak ditemukan"
                        action={
                            filters.active && (
                                <button
                                    type="button"
                                    onClick={filters.reset}
                                    className="rounded-xl bg-ink px-6 py-3 text-sm font-bold text-cream hover:bg-ink/90"
                                >
                                    Reset semua filter
                                </button>
                            )
                        }
                    >
                        Belum ada properti yang cocok dengan pencarian ini. Coba ubah atau hapus filter.
                    </EmptyState>
                )}

                <Pagination links={properties.links} />
            </div>
        </PublicLayout>
    );
}

function Hero() {
    const button =
        "inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-bold transition-colors";

    return (
        <section className="relative mb-10 overflow-hidden rounded-[2rem] bg-ink">
            <div
                aria-hidden="true"
                className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold/20 blur-[120px]"
            />
            <div className="relative flex flex-col gap-10 px-6 py-12 sm:px-10 md:flex-row md:items-center md:justify-between md:px-16 md:py-16">
                <div className="max-w-xl">
                    <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-[11px] font-black uppercase tracking-widest text-white">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-gold" />
                        Aset eksklusif tersedia
                    </p>
                    <h1 className="mb-5 text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
                        Marketplace properti <span className="text-gold">pilihan terbaik</span>
                    </h1>
                    <p className="mb-8 text-base leading-relaxed text-cream/75 sm:text-lg">
                        Temukan aset properti pilihan melalui sistem lelang transparan atau titip jual yang aman.
                    </p>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Link
                            href={route("property-for-sale.index", { listing_category: "auction" })}
                            className={`${button} bg-gold text-ink hover:bg-gold/90`}
                        >
                            <Gavel size={18} aria-hidden="true" /> Ikuti Lelang
                        </Link>
                        <Link
                            href={route("property-for-sale.index", { listing_category: "sale" })}
                            className={`${button} border border-white/15 bg-white/5 text-white hover:bg-white/10`}
                        >
                            <PackageSearch size={18} aria-hidden="true" /> Lihat Properti Dijual
                        </Link>
                    </div>
                </div>
                <img
                    src="/assets/img/sell.svg"
                    alt=""
                    className="hidden h-72 w-72 rotate-3 rounded-[2rem] object-cover shadow-2xl md:block"
                />
            </div>
        </section>
    );
}

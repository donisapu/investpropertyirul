import { useState } from "react";
import { ChevronDown, Home, MapPin, Search, SlidersHorizontal, Tag, X } from "lucide-react";
import { digitsOnly, groupDigits } from "@/lib/money";

export const FILTER_KEYS = ["search", "location", "type", "listing_category", "min_price", "max_price"];

const CATEGORIES = [
    { value: "", label: "Semua metode" },
    { value: "sale", label: "Jual langsung" },
    { value: "auction", label: "Lelang / Cessie" },
];

const input =
    "h-12 w-full rounded-xl border border-gold-line bg-cream text-base text-ink placeholder:text-ink-faint outline-none transition focus:border-gold focus:ring-4 focus:ring-gold-line/50 sm:text-sm";

function Labelled({ id, label, icon: Icon, children }) {
    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-ink-soft">
                {label}
            </label>
            <div className="relative">
                {Icon && (
                    <Icon
                        size={18}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft"
                    />
                )}
                {children}
            </div>
        </div>
    );
}

/**
 * Search and filter form for /property-for-sale. State lives in `filters` (useQueryFilters);
 * on mobile the extra fields fold away behind one button, the search box stays visible.
 */
export default function ListingFilters({ filters, propertyTypes = [] }) {
    const { values, set, apply, reset, active } = filters;
    const [open, setOpen] = useState(false);
    const onSubmit = (e) => {
        e.preventDefault();
        apply();
        setOpen(false);
    };
    const price = (key) => ({
        id: `filter-${key}`,
        inputMode: "numeric",
        value: groupDigits(values[key]),
        onChange: (e) => set(key, digitsOnly(e.target.value)),
    });

    return (
        <form
            role="search"
            onSubmit={onSubmit}
            className="mb-10 rounded-3xl border border-gold-line bg-paper p-4 sm:p-6"
        >
            <div className="flex gap-3">
                <div className="flex-1">
                    <label htmlFor="filter-search" className="sr-only">
                        Cari properti
                    </label>
                    <div className="relative">
                        <Search
                            size={18}
                            aria-hidden="true"
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft"
                        />
                        <input
                            id="filter-search"
                            type="search"
                            value={values.search}
                            onChange={(e) => set("search", e.target.value)}
                            placeholder="Cari nama atau lokasi properti"
                            className={`${input} pl-11 pr-4`}
                        />
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    aria-expanded={open}
                    aria-controls="listing-filter-fields"
                    className="inline-flex h-12 items-center gap-2 rounded-xl border border-gold-line bg-cream-deep px-4 text-sm font-bold text-ink md:hidden"
                >
                    <SlidersHorizontal size={16} aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only">Filter</span>
                    <ChevronDown size={16} aria-hidden="true" className={open ? "rotate-180" : ""} />
                </button>
            </div>

            <div id="listing-filter-fields" className={`${open ? "grid" : "hidden"} mt-4 gap-4 md:grid`}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Labelled id="filter-location" label="Area / kota" icon={MapPin}>
                        <input
                            id="filter-location"
                            value={values.location}
                            onChange={(e) => set("location", e.target.value)}
                            placeholder="Semua lokasi"
                            className={`${input} pl-11 pr-4`}
                        />
                    </Labelled>
                    <Labelled id="filter-type" label="Jenis properti" icon={Home}>
                        <select
                            id="filter-type"
                            value={values.type}
                            onChange={(e) => set("type", e.target.value)}
                            className={`${input} appearance-none pl-11 pr-10`}
                        >
                            <option value="">Semua jenis</option>
                            {propertyTypes.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </Labelled>
                    <Labelled id="filter-listing_category" label="Metode transaksi" icon={Tag}>
                        <select
                            id="filter-listing_category"
                            value={values.listing_category}
                            onChange={(e) => set("listing_category", e.target.value)}
                            className={`${input} appearance-none pl-11 pr-10`}
                        >
                            {CATEGORIES.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </Labelled>
                    <Labelled id="filter-min_price" label="Harga minimum (Rp)">
                        <input {...price("min_price")} placeholder="0" className={`${input} px-4 font-bold`} />
                    </Labelled>
                    <Labelled id="filter-max_price" label="Harga maksimum (Rp)">
                        <input
                            {...price("max_price")}
                            placeholder="Tanpa batas"
                            className={`${input} px-4 font-bold`}
                        />
                    </Labelled>
                    <div className="flex items-end gap-3">
                        <button
                            type="submit"
                            className="h-12 flex-1 rounded-xl bg-ink text-sm font-extrabold text-cream transition-colors hover:bg-ink/90"
                        >
                            Terapkan
                        </button>
                        {active && (
                            <button
                                type="button"
                                onClick={reset}
                                className="inline-flex h-12 items-center gap-1.5 rounded-xl px-4 text-sm font-bold text-ink-soft hover:bg-cream-sink hover:text-ink"
                            >
                                <X size={16} aria-hidden="true" /> Reset
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </form>
    );
}

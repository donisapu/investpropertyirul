import { comparePrice } from "@/lib/priceComparison";
import { formatRupiah } from "@/lib/money";

/** Listing price against market value, with a bar for the difference when market value is known. */
export default function PriceComparison({ price, marketValue, priceLabel = "Harga listing" }) {
    const diff = comparePrice(price, marketValue);

    return (
        <section aria-labelledby="price-comparison" className="space-y-3">
            <h3 id="price-comparison" className="text-base font-extrabold text-ink">
                Perbandingan Harga
            </h3>
            <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-soft">{priceLabel}</dt>
                    <dd className="font-extrabold tabular-nums text-ink">{formatRupiah(price)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-soft">Harga pasar</dt>
                    <dd className="font-extrabold tabular-nums text-ink">{diff ? formatRupiah(marketValue) : "-"}</dd>
                </div>
            </dl>
            {diff && (
                <div className="space-y-1.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-cream-sink">
                        <div
                            className={`h-full rounded-full ${diff.below ? "bg-status-success" : "bg-status-danger"}`}
                            style={{ width: `${diff.barWidth}%` }}
                        />
                    </div>
                    <p className={`text-sm font-bold ${diff.below ? "text-status-success" : "text-status-danger"}`}>
                        {diff.below ? "Di bawah" : "Di atas"} harga pasar ({Math.abs(diff.percent).toFixed(1)}%)
                    </p>
                </div>
            )}
        </section>
    );
}

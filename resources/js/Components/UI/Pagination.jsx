import { Link } from "@inertiajs/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Page links for a Laravel paginator (`links` from ->paginate()). The first and last entries
 * are previous/next; their HTML labels ("&laquo; Previous") are replaced, never injected.
 */
export default function Pagination({ links, label = "Halaman" }) {
    if (!links || links.length <= 3) return null;

    const last = links.length - 1;

    return (
        <nav aria-label={label} className="mt-12 flex flex-wrap items-center justify-center gap-2">
            {links.map((link, i) => {
                const edge = i === 0 ? "prev" : i === last ? "next" : null;
                const text = edge === "prev" ? "Sebelumnya" : edge === "next" ? "Berikutnya" : link.label;
                const content = edge ? (
                    <>
                        {edge === "prev" && <ChevronLeft size={14} aria-hidden="true" />}
                        <span className="hidden sm:inline">{text}</span>
                        {edge === "next" && <ChevronRight size={14} aria-hidden="true" />}
                    </>
                ) : (
                    text
                );
                const base =
                    "inline-flex h-10 min-w-[2.5rem] items-center justify-center gap-1 rounded-full px-4 text-xs font-bold transition-colors";

                if (!link.url) {
                    return (
                        <span
                            key={i}
                            aria-disabled="true"
                            aria-label={edge ? text : undefined}
                            className={`${base} border border-gold-line text-ink-faint`}
                        >
                            {content}
                        </span>
                    );
                }

                return (
                    <Link
                        key={i}
                        href={link.url}
                        preserveScroll={false}
                        aria-label={edge ? text : `${label} ${text}`}
                        aria-current={link.active ? "page" : undefined}
                        className={`${base} ${
                            link.active
                                ? "bg-ink text-cream"
                                : "border border-gold-line bg-paper text-ink-soft hover:border-gold hover:text-ink"
                        }`}
                    >
                        {content}
                    </Link>
                );
            })}
        </nav>
    );
}

import { ExternalLink, MapPin } from "lucide-react";

const TONES = {
    gold: {
        heading: "text-ink",
        icon: "text-gold-ink",
        box: "bg-cream-sink border-gold-line",
        muted: "text-ink-soft",
        link: "text-gold-ink hover:text-ink",
    },
    slate: {
        heading: "text-slate-900",
        icon: "text-emerald-600",
        box: "bg-slate-100 border-slate-100",
        muted: "text-slate-400",
        link: "text-emerald-700 hover:text-emerald-800",
    },
};

/**
 * "Lokasi & Sekitar" block. `map` comes from the server (App\Support\MapEmbed):
 * { embed_url, open_url } or null. A share link Google will not embed still gets
 * an "open in Google Maps" link instead of a blank box.
 */
export default function LocationMap({ map, tone = "gold" }) {
    if (!map) return null;
    const t = TONES[tone] ?? TONES.gold;

    return (
        <div>
            <div className="flex items-center justify-between gap-3 mb-3">
                <h3 className={`text-lg font-extrabold flex items-center gap-2 ${t.heading}`}>
                    <MapPin className={`w-5 h-5 ${t.icon}`} />
                    Lokasi & Sekitar
                </h3>
                {map.open_url && (
                    <a
                        href={map.open_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`text-xs font-bold inline-flex items-center gap-1 ${t.link}`}
                    >
                        Buka di Google Maps <ExternalLink size={12} />
                    </a>
                )}
            </div>
            <div className={`aspect-video w-full rounded-2xl overflow-hidden border shadow-inner ${t.box}`}>
                {map.embed_url ? (
                    <iframe
                        src={map.embed_url}
                        title="Peta lokasi"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                    />
                ) : (
                    <div
                        className={`w-full h-full flex flex-col items-center justify-center gap-2 text-sm font-medium ${t.muted}`}
                    >
                        <MapPin className="w-6 h-6" />
                        Pratinjau peta tidak tersedia
                    </div>
                )}
            </div>
        </div>
    );
}

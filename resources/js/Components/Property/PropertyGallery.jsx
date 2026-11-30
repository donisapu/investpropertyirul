import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import ImageWithFallback from "@/Components/UI/ImageWithFallback";
import useLightbox from "@/hooks/useLightbox";

/**
 * Photo grid (one large photo, up to three beside it from md) with a full-screen viewer.
 * `images` is [{ url, thumb_url }] from App\Http\Resources\Public\ImageResource.
 */
export default function PropertyGallery({ images = [], name }) {
    const photos = images.length > 0 ? images : [{ url: null, thumb_url: null }];
    const count = images.length;
    const box = useLightbox(Math.max(count, 1));
    const side = photos.slice(1, 4);
    const hidden = count - 4;

    return (
        <>
            <div className="relative overflow-hidden rounded-3xl bg-cream-sink">
                <div
                    className={`grid h-[280px] grid-rows-1 gap-2 sm:h-[360px] md:h-[460px] ${
                        side.length ? "md:grid-cols-4" : ""
                    }`}
                >
                    <button
                        type="button"
                        onClick={() => count && box.open(0)}
                        disabled={!count}
                        aria-label={count ? `Lihat foto 1 dari ${count}` : undefined}
                        className={`group relative h-full overflow-hidden ${side.length ? "md:col-span-3" : ""}`}
                    >
                        <ImageWithFallback
                            src={photos[0].url}
                            alt={name}
                            loading="eager"
                            fetchPriority="high"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                    </button>

                    {side.length > 0 && (
                        <div className="hidden h-full min-h-0 flex-col gap-2 md:flex">
                            {side.map((photo, i) => {
                                const showMore = i === side.length - 1 && hidden > 0;
                                return (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => box.open(i + 1)}
                                        aria-label={`Lihat foto ${i + 2} dari ${count}`}
                                        className="group relative min-h-0 flex-1 overflow-hidden"
                                    >
                                        <ImageWithFallback
                                            src={photo.thumb_url || photo.url}
                                            alt=""
                                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                        {showMore && (
                                            <span className="absolute inset-0 flex items-center justify-center bg-ink/50 text-xl font-black text-cream">
                                                +{hidden}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {count > 1 && (
                    <button
                        type="button"
                        onClick={() => box.open(0)}
                        className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-xl bg-ink/85 px-4 py-2.5 text-xs font-bold text-cream backdrop-blur hover:bg-ink"
                    >
                        <Images size={14} aria-hidden="true" /> Lihat {count} foto
                    </button>
                )}
            </div>

            {box.isOpen && (
                <Lightbox
                    photo={photos[box.index]}
                    position={box.index + 1}
                    count={count}
                    name={name}
                    onClose={box.close}
                    onPrev={box.prev}
                    onNext={box.next}
                />
            )}
        </>
    );
}

function Lightbox({ photo, position, count, name, onClose, onPrev, onNext }) {
    const button =
        "absolute rounded-full bg-white/10 p-2 text-white backdrop-blur hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={`Foto ${name}`}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
            onClick={onClose}
        >
            <img
                src={photo.url}
                alt={`${name}, foto ${position} dari ${count}`}
                className="max-h-[85vh] max-w-full select-none rounded-lg object-contain"
                onClick={(e) => e.stopPropagation()}
            />

            <button type="button" autoFocus onClick={onClose} aria-label="Tutup" className={`${button} right-4 top-4`}>
                <X className="h-6 w-6" />
            </button>

            {count > 1 && (
                <>
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onPrev();
                        }}
                        aria-label="Foto sebelumnya"
                        className={`${button} left-2 top-1/2 -translate-y-1/2 sm:left-4`}
                    >
                        <ChevronLeft className="h-8 w-8" />
                    </button>
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onNext();
                        }}
                        aria-label="Foto berikutnya"
                        className={`${button} right-2 top-1/2 -translate-y-1/2 sm:right-4`}
                    >
                        <ChevronRight className="h-8 w-8" />
                    </button>
                    <p
                        aria-live="polite"
                        className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-4 py-2 text-sm font-medium text-white/80"
                    >
                        {position} / {count}
                    </p>
                </>
            )}
        </div>
    );
}

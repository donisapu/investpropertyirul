import { Head, usePage } from "@inertiajs/react";
import { ArrowDown, MapPin, MessageCircle, Mail } from "lucide-react";
import PublicLayout from "@/Layouts/PublicLayout";

/*
 * Developer project detail. Replaces the old Blade page (resources/views/projects/show.blade.php),
 * so it gets the shared, feature-aware header and footer. Contact goes to the number and email in
 * Website Settings, never a hardcoded address.
 */
function ContactButton({ settings, projectTitle }) {
    const wa = settings?.whatsapp?.replace(/\D/g, "");
    const text = encodeURIComponent(`Halo, saya tertarik dengan proyek ${projectTitle}.`);

    if (wa) {
        return (
            <a
                href={`https://wa.me/${wa}?text=${text}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90"
            >
                <MessageCircle size={16} /> Hubungi Kami
            </a>
        );
    }
    if (settings?.email) {
        return (
            <a
                href={`mailto:${settings.email}?subject=${encodeURIComponent(projectTitle)}`}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90"
            >
                <Mail size={16} /> Hubungi Kami
            </a>
        );
    }
    return null;
}

function Paragraphs({ text, className = "" }) {
    if (!text) return null;
    return (
        <div className={`space-y-4 text-[15px] leading-relaxed text-ink-soft ${className}`}>
            {text.split(/\n{2,}/).map((p, i) => (
                <p key={i} className="whitespace-pre-line">
                    {p}
                </p>
            ))}
        </div>
    );
}

export default function Show({ project }) {
    const { settings } = usePage().props;
    const [highlight1, highlight2] = project.highlights;

    return (
        <PublicLayout>
            <Head title={project.title} />

            {/* Hero */}
            <section className="relative h-[55vh] min-h-[360px] overflow-hidden bg-ink md:h-[65vh]">
                {project.banner_url && (
                    <img
                        src={project.banner_url}
                        alt={project.title}
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
                <div className="relative mx-auto flex h-full max-w-6xl items-center px-6 sm:px-10">
                    <div className="max-w-2xl text-white">
                        <h1 className="text-3xl font-semibold uppercase tracking-[0.14em] sm:text-4xl lg:text-5xl">
                            {project.title}
                        </h1>
                        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.25em] text-white/85">
                            <span>Project</span>
                            <span className="h-px w-8 bg-white/40" />
                            <span>{project.type}</span>
                            {project.status && (
                                <span className="rounded-full bg-white/15 px-3 py-1 tracking-[0.15em] backdrop-blur">
                                    {project.status}
                                </span>
                            )}
                        </div>
                        {project.location && (
                            <p className="mt-4 flex items-center gap-1.5 text-sm text-white/85">
                                <MapPin size={15} /> {project.location}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-6xl px-6 py-14 sm:px-10">
                {/* Intro */}
                <div className="mx-auto max-w-3xl text-center">
                    <Paragraphs text={project.description} />
                    <a
                        href="#details"
                        className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink px-5 py-2 text-sm font-semibold text-ink transition hover:bg-ink hover:text-cream"
                    >
                        Explore <ArrowDown size={15} />
                    </a>
                </div>

                {/* Video + description 1 */}
                <section id="details" className="mt-14 grid scroll-mt-24 items-start gap-8 md:grid-cols-2">
                    {project.youtube_id && (
                        <div className="aspect-video overflow-hidden rounded-2xl bg-cream-sink">
                            <iframe
                                className="h-full w-full"
                                src={`https://www.youtube-nocookie.com/embed/${project.youtube_id}?rel=0`}
                                title={project.title}
                                loading="lazy"
                                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                            />
                        </div>
                    )}
                    <Paragraphs
                        text={project.description_1}
                        className={project.youtube_id ? "" : "md:col-span-2"}
                    />
                </section>

                {/* Description 2 + CTA */}
                <section className="mt-16 text-center">
                    <h2 className="text-2xl font-semibold uppercase tracking-[0.18em] text-ink sm:text-3xl">
                        {project.title}
                    </h2>
                    <Paragraphs text={project.description_2} className="mx-auto mt-4 max-w-3xl" />
                    <div className="mt-6">
                        <ContactButton settings={settings} projectTitle={project.title} />
                    </div>
                </section>

                {highlight1 && (
                    <img
                        src={highlight1}
                        alt=""
                        loading="lazy"
                        className="mt-14 w-full rounded-2xl object-cover"
                    />
                )}

                {(highlight2 || project.description_3) && (
                    <section className="mt-10 grid items-start gap-8 md:grid-cols-2">
                        {highlight2 && (
                            <img
                                src={highlight2}
                                alt=""
                                loading="lazy"
                                className="w-full rounded-xl object-cover"
                            />
                        )}
                        <div className={highlight2 ? "" : "md:col-span-2"}>
                            <Paragraphs text={project.description_3} />
                            <div className="mt-6">
                                <ContactButton settings={settings} projectTitle={project.title} />
                            </div>
                        </div>
                    </section>
                )}

                {project.gallery.length > 0 && (
                    <section className="mt-16">
                        <h3 className="text-center text-sm font-semibold uppercase tracking-[0.35em] text-ink">
                            Gallery
                        </h3>
                        <div className="mt-6 columns-2 gap-4 md:columns-3">
                            {project.gallery.map((src) => (
                                <img
                                    key={src}
                                    src={src}
                                    alt=""
                                    loading="lazy"
                                    className="mb-4 w-full rounded-lg"
                                />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}

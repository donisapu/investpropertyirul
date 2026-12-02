import PublicLayout from "@/Layouts/PublicLayout";
import { Head } from "@inertiajs/react";

/** Shell for the plain-text public pages: dark hero, then a column of cards. */
export default function LegalPage({ title, eyebrow, intro, updated, children }) {
    return (
        <PublicLayout>
            <Head title={`${title} - Gain Properties`} />

            <div className="bg-ink px-4 pb-16 pt-24 text-cream">
                <div className="mx-auto max-w-3xl text-center">
                    <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gold">{eyebrow}</p>
                    <h1 className="mb-4 text-3xl font-extrabold tracking-tight md:text-5xl">{title}</h1>
                    {intro && <p className="mx-auto max-w-2xl text-base text-cream/70 md:text-lg">{intro}</p>}
                    {updated && <p className="mt-4 font-mono text-xs text-cream/50">Terakhir diperbarui: {updated}</p>}
                </div>
            </div>

            <div className="bg-cream-deep px-4 py-16">
                <div className="mx-auto max-w-3xl space-y-6">{children}</div>
            </div>
        </PublicLayout>
    );
}

export function LegalSection({ id, title, children }) {
    return (
        <section id={id} className="rounded-2xl border border-gold-line bg-cream p-6 shadow-sm md:p-8">
            <h2 className="mb-4 border-b border-gold-line pb-3 text-xl font-bold text-ink md:text-2xl">{title}</h2>
            <div className="space-y-3 leading-relaxed text-ink-soft">{children}</div>
        </section>
    );
}

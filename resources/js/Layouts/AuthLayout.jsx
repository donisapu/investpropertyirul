import { Head, Link, usePage } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";
import { logoUrl, siteName } from "@/lib/brand";

/*
 * Full-page shell for sign-in, sign-up and account steps. Mobile first: on a phone the form
 * fills the screen (no card, no modal); from `sm` it sits in a card. The way back goes to the
 * page the visitor came from when there is one (`back`), otherwise home.
 */
export default function AuthLayout({ title, subtitle, back, children, footer }) {
    const { settings } = usePage().props;
    const logo = logoUrl(settings);
    const name = siteName(settings);

    return (
        <div className="flex min-h-screen flex-col bg-cream font-sans text-ink antialiased">
            <Head title={title} />

            <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
                <Link href="/" className="flex min-h-[44px] items-center gap-2.5" aria-label={`${name} - beranda`}>
                    {logo && <img src={logo} alt="" className="h-9 w-9 object-contain" />}
                    <span className="text-[15px] font-extrabold uppercase tracking-[1.3px]">{name}</span>
                </Link>
                <Link
                    href={back || "/"}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold text-ink-soft transition hover:text-ink"
                >
                    <ArrowLeft size={16} aria-hidden="true" />
                    <span>{back ? "Kembali" : "Beranda"}</span>
                </Link>
            </header>

            <main className="flex flex-1 items-start justify-center px-5 pb-10 pt-4 sm:items-center sm:px-8 sm:py-12">
                <div className="w-full max-w-[440px] sm:rounded-3xl sm:border sm:border-gold-line sm:bg-paper sm:p-10 sm:shadow-[0_20px_60px_-30px_rgba(36,38,32,0.25)]">
                    <h1 className="text-[26px] font-bold leading-tight tracking-tight sm:text-[28px]">{title}</h1>
                    {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{subtitle}</p>}
                    <div className="mt-7">{children}</div>
                    {footer && <div className="mt-8 border-t border-gold-line pt-6 text-center text-[14px] text-ink-soft">{footer}</div>}
                </div>
            </main>

            <footer className="px-5 pb-6 text-center text-[12px] text-ink-soft">
                © {new Date().getFullYear()} {name}
            </footer>
        </div>
    );
}

/* An inline text link in the auth screens. */
export function AuthLink({ href, children, ...props }) {
    return (
        <Link href={href} className="font-semibold text-gold-ink underline-offset-4 hover:underline" {...props}>
            {children}
        </Link>
    );
}

/**
 * Admin-written rich text (property detail, timeline, market). The server sanitizes it
 * (App\Casts\SafeHtml) before it reaches the page, so this is the one place that renders HTML.
 */
export default function RichText({ html, className = "" }) {
    if (!html) return null;

    return (
        <div
            className={`text-sm leading-relaxed text-ink-soft md:text-base [&_a]:font-bold [&_a]:text-gold-ink [&_a]:underline [&_h2]:mb-2 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-extrabold [&_h2]:text-ink [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:font-extrabold [&_h3]:text-ink [&_li]:mb-1 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-4 [&_strong]:text-ink [&_table]:w-full [&_td]:border [&_td]:border-gold-line [&_td]:p-2 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 ${className}`}
            // eslint-disable-next-line react/no-danger -- sanitized server-side by App\Casts\SafeHtml
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}

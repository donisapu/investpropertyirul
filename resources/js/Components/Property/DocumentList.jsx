import { Download, FileText } from "lucide-react";

/** Supporting documents: [{ name, url }]. Opens in a new tab. */
export default function DocumentList({ documents = [] }) {
    if (documents.length === 0) {
        return <p className="text-sm text-ink-soft">Belum ada dokumen untuk properti ini.</p>;
    }

    return (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {documents.map((doc, i) => (
                <li key={i}>
                    <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-3 rounded-2xl border border-gold-line bg-paper p-4 transition-colors hover:border-gold"
                    >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream-sink text-gold-ink">
                            <FileText size={18} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-extrabold text-ink group-hover:text-gold-ink">
                                {doc.name}
                            </span>
                            <span className="text-xs text-ink-soft">Buka dokumen</span>
                        </span>
                        <Download size={16} className="shrink-0 text-ink-soft" aria-hidden="true" />
                    </a>
                </li>
            ))}
        </ul>
    );
}

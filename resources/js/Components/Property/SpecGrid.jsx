/** Key facts as tiles: [{ icon, label, value }]. Items without a value are left out. */
export default function SpecGrid({ items }) {
    const shown = items.filter((item) => item.value !== null && item.value !== undefined && item.value !== "");

    return (
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {shown.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 rounded-2xl border border-gold-line bg-paper p-4">
                    {Icon && (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream-sink text-gold-ink">
                            <Icon size={18} aria-hidden="true" />
                        </div>
                    )}
                    <div className="min-w-0">
                        <dt className="text-[11px] font-extrabold uppercase tracking-wider text-ink-soft">{label}</dt>
                        <dd className="truncate text-sm font-extrabold text-ink">{value}</dd>
                    </div>
                </div>
            ))}
        </dl>
    );
}

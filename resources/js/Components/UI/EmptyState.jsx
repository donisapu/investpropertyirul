/** Shown where a list has nothing to show. `action` is an optional button or link. */
export default function EmptyState({ icon: Icon, title, children, action }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-gold-line bg-paper px-6 py-16 text-center">
            {Icon && (
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-cream-sink text-ink-soft">
                    <Icon size={28} aria-hidden="true" />
                </div>
            )}
            <h3 className="text-xl font-extrabold text-ink">{title}</h3>
            {children && <p className="mt-2 max-w-md text-sm text-ink-soft">{children}</p>}
            {action && <div className="mt-6">{action}</div>}
        </div>
    );
}

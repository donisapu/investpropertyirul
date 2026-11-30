const TONES = {
    neutral: "bg-cream-sink text-ink-soft",
    gold: "bg-cream-sink text-gold-ink",
    dark: "bg-ink text-cream",
    success: "bg-status-success-bg text-status-success",
    warn: "bg-amber-100 text-status-warn",
    danger: "bg-status-danger-bg text-status-danger",
    info: "bg-status-info-bg text-status-info",
};

/** Small uppercase label: listing kind, status, ownership. */
export default function Badge({ tone = "neutral", icon: Icon, className = "", children }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider ${
                TONES[tone] ?? TONES.neutral
            } ${className}`}
        >
            {Icon && <Icon size={12} aria-hidden="true" />}
            {children}
        </span>
    );
}

import { Loader2 } from "lucide-react";

export default function SubmitButton({ processing, children, variant = "primary", ...props }) {
    const look =
        variant === "primary"
            ? "bg-ink text-cream hover:bg-ink-soft"
            : "border border-gold-edge bg-transparent text-ink hover:border-ink";
    return (
        <button
            type="submit"
            disabled={processing}
            aria-busy={processing || undefined}
            className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink disabled:cursor-wait disabled:opacity-70 ${look}`}
            {...props}
        >
            {processing && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
            {children}
        </button>
    );
}

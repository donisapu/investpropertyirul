import { useId, useState } from "react";

/**
 * Accessible tabs. `tabs` is [{ id, label, content }]; tabs without content are left out.
 * Arrow keys move between tabs (WAI-ARIA tabs pattern, automatic activation).
 */
export default function Tabs({ tabs, label }) {
    const shown = tabs.filter((tab) => tab.content);
    const [active, setActive] = useState(shown[0]?.id);
    const base = useId();

    if (shown.length === 0) return null;

    const current = shown.find((tab) => tab.id === active) ?? shown[0];
    const tabId = (id) => `${base}-tab-${id}`;
    const panelId = (id) => `${base}-panel-${id}`;

    const onKeyDown = (e) => {
        const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const i = shown.findIndex((tab) => tab.id === current.id);
        const next = shown[(i + step + shown.length) % shown.length];
        setActive(next.id);
        document.getElementById(tabId(next.id))?.focus();
    };

    return (
        <div>
            <div
                role="tablist"
                aria-label={label}
                onKeyDown={onKeyDown}
                className="flex gap-1 overflow-x-auto border-b border-gold-line p-2"
            >
                {shown.map((tab) => {
                    const selected = tab.id === current.id;
                    return (
                        <button
                            key={tab.id}
                            id={tabId(tab.id)}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            aria-controls={panelId(tab.id)}
                            tabIndex={selected ? 0 : -1}
                            onClick={() => setActive(tab.id)}
                            className={`whitespace-nowrap rounded-xl px-5 py-3 text-sm font-extrabold transition-colors ${
                                selected ? "bg-ink text-cream" : "text-ink-soft hover:bg-cream-sink hover:text-ink"
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>
            <div
                id={panelId(current.id)}
                role="tabpanel"
                aria-labelledby={tabId(current.id)}
                tabIndex={0}
                className="p-6 md:p-8"
            >
                {current.content}
            </div>
        </div>
    );
}

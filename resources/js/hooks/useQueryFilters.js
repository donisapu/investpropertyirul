import { useEffect, useRef, useState } from "react";
import { router, usePage } from "@inertiajs/react";

/** Read `keys` from the query string of an Inertia page URL ("/path?a=1"). */
export function readQuery(url, keys) {
    const params = new URLSearchParams(url.split("?")[1] ?? "");

    return Object.fromEntries(keys.map((key) => [key, params.get(key) ?? ""]));
}

/** Drop empty values so the URL stays short: { a: "", b: "x" } -> { b: "x" }. */
export function compact(values) {
    return Object.fromEntries(Object.entries(values).filter(([, v]) => v !== "" && v != null));
}

/**
 * Filter form state kept in the URL. Starts from the current page URL (works on the server
 * render too), `apply()` visits the same path with the filters, `reset()` clears them. The
 * `debounced` key (a search box) applies itself after the visitor stops typing.
 */
export default function useQueryFilters(keys, { debounced = null, delay = 500 } = {}) {
    const { url } = usePage();
    const path = url.split("?")[0];
    const [values, setValues] = useState(() => readQuery(url, keys));

    const typed = debounced ? values[debounced] : null;
    const applied = useRef(typed);

    const visit = (next) => {
        if (debounced) applied.current = next[debounced];
        router.get(path, compact(next), { preserveState: true, preserveScroll: true, replace: true });
    };

    const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
    const apply = () => visit(values);
    const reset = () => {
        const empty = Object.fromEntries(keys.map((key) => [key, ""]));
        setValues(empty);
        visit(empty);
    };
    const latest = useRef(values);
    latest.current = values;

    useEffect(() => {
        if (!debounced || typed === applied.current) return undefined;

        const timer = setTimeout(() => visit(latest.current), delay);

        return () => clearTimeout(timer);
        // visit only reads `path` and refs; `path` cannot change while the page is mounted.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [typed, debounced, delay]);

    return { values, set, apply, reset, active: Object.keys(compact(values)).length > 0 };
}

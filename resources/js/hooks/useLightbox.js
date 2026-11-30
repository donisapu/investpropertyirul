import { useCallback, useEffect, useState } from "react";

/**
 * Full-screen photo viewer state for `count` photos. While open: page scroll is locked (and
 * restored on close or unmount), Escape closes, arrow keys step through the photos.
 */
export default function useLightbox(count) {
    const [index, setIndex] = useState(null);
    const isOpen = index !== null;

    const open = useCallback((i = 0) => setIndex(i), []);
    const close = useCallback(() => setIndex(null), []);
    const next = useCallback(() => setIndex((i) => (i === null ? i : (i + 1) % count)), [count]);
    const prev = useCallback(() => setIndex((i) => (i === null ? i : (i - 1 + count) % count)), [count]);

    useEffect(() => {
        if (!isOpen) return undefined;

        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const onKey = (e) => {
            if (e.key === "Escape") close();
            if (e.key === "ArrowRight") next();
            if (e.key === "ArrowLeft") prev();
        };
        window.addEventListener("keydown", onKey);

        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener("keydown", onKey);
        };
    }, [isOpen, close, next, prev]);

    return { isOpen, index: index ?? 0, open, close, next, prev };
}

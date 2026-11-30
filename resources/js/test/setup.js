import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => {
    cleanup();
    document.body.style.overflow = "";
});

/* Ziggy's route() is global in the app; tests get a readable stand-in. */
globalThis.route = vi.fn((name, params) => {
    if (params === undefined) return `/${name}`;
    if (typeof params === "object") return `/${name}?${new URLSearchParams(params)}`;
    return `/${name}/${params}`;
});

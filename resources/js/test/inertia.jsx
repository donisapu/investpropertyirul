import { vi } from "vitest";

/*
 * Stand-in for @inertiajs/react in component tests: Link is a plain anchor, router calls are
 * recorded, usePage() returns whatever `page` holds. Use with
 *   vi.mock("@inertiajs/react", () => import("@/test/inertia"));
 */
export const page = { url: "/", props: {} };
export const router = { get: vi.fn(), post: vi.fn(), visit: vi.fn() };
export const usePage = () => page;
export function Link({ href, children, preserveScroll: _p, preserveState: _s, ...props }) {
    return (
        <a href={href} {...props}>
            {children}
        </a>
    );
}
export const Head = () => null;

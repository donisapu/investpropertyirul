import { render, screen } from "@testing-library/react";
import Pagination from "./Pagination";

vi.mock("@inertiajs/react", () => import("@/test/inertia"));

const links = [
    { url: null, label: "&laquo; Previous", active: false },
    { url: "/p?page=1", label: "1", active: true },
    { url: "/p?page=2", label: "2", active: false },
    { url: "/p?page=2", label: "Next &raquo;", active: false },
];

describe("Pagination", () => {
    it("renders page links without injecting the paginator's HTML labels", () => {
        const { container } = render(<Pagination links={links} />);

        expect(container.innerHTML).not.toContain("&amp;laquo;");
        expect(container.textContent).not.toMatch(/laquo|raquo|Previous|Next/);
        expect(screen.getByRole("link", { name: "Berikutnya" })).toHaveAttribute("href", "/p?page=2");
        expect(screen.getByRole("link", { name: "Halaman 1" })).toHaveAttribute("aria-current", "page");
    });

    it("shows the previous control as disabled on the first page", () => {
        render(<Pagination links={links} />);

        expect(screen.queryByRole("link", { name: "Sebelumnya" })).toBeNull();
        expect(screen.getByLabelText("Sebelumnya")).toHaveAttribute("aria-disabled", "true");
    });

    it("hides itself when there is only one page", () => {
        const { container } = render(<Pagination links={[links[0], links[1], links[3]]} />);

        expect(container).toBeEmptyDOMElement();
    });

    it("keeps an untrusted label as text", () => {
        render(
            <Pagination
                links={[
                    links[0],
                    { url: "/x", label: "<img src=x onerror=alert(1)>", active: false },
                    links[2],
                    links[3],
                ]}
            />,
        );

        expect(document.querySelector("img")).toBeNull();
    });
});

import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ListingFilters, { FILTER_KEYS } from "./ListingFilters";
import useQueryFilters, { compact, readQuery } from "@/hooks/useQueryFilters";
import { page, router } from "@/test/inertia";

vi.mock("@inertiajs/react", () => import("@/test/inertia"));

function Harness() {
    const filters = useQueryFilters(FILTER_KEYS, { debounced: "search" });
    return <ListingFilters filters={filters} propertyTypes={[{ value: "Villa", label: "Villa" }]} />;
}

afterEach(() => vi.useRealTimers());

beforeEach(() => {
    router.get.mockClear();
    page.url = "/property-for-sale?location=Ubud&listing_category=auction";
});

describe("query helpers", () => {
    it("reads filters from the page URL, empty when missing", () => {
        expect(readQuery("/x?a=1", ["a", "b"])).toEqual({ a: "1", b: "" });
        expect(readQuery("/x", ["a"])).toEqual({ a: "" });
    });

    it("drops empty values", () => {
        expect(compact({ a: "", b: "x", c: null })).toEqual({ b: "x" });
    });
});

describe("ListingFilters", () => {
    it("starts from the filters in the URL", () => {
        render(<Harness />);

        expect(screen.getByLabelText("Area / kota")).toHaveValue("Ubud");
        expect(screen.getByLabelText("Metode transaksi")).toHaveValue("auction");
    });

    it("applies the form to the same path, without empty values", async () => {
        const user = userEvent.setup();
        render(<Harness />);

        await user.selectOptions(screen.getByLabelText("Jenis properti"), "Villa");
        await user.type(screen.getByLabelText("Harga minimum (Rp)"), "1.500.000");
        await user.click(screen.getByRole("button", { name: "Terapkan" }));

        expect(router.get).toHaveBeenCalledWith(
            "/property-for-sale",
            { location: "Ubud", listing_category: "auction", type: "Villa", min_price: "1500000" },
            expect.objectContaining({ preserveState: true }),
        );
        expect(screen.getByLabelText("Harga minimum (Rp)")).toHaveValue("1.500.000");
    });

    it("searches once the visitor stops typing", () => {
        vi.useFakeTimers();
        render(<Harness />);
        const box = screen.getByLabelText("Cari properti");

        for (const text of ["v", "vi", "villa"]) fireEvent.change(box, { target: { value: text } });
        act(() => vi.advanceTimersByTime(499));
        expect(router.get).not.toHaveBeenCalled();

        act(() => vi.advanceTimersByTime(1));
        expect(router.get).toHaveBeenCalledTimes(1);
        expect(router.get.mock.calls[0][1]).toMatchObject({ search: "villa" });
    });

    it("resets every filter", async () => {
        render(<Harness />);

        await userEvent.click(screen.getByRole("button", { name: "Reset" }));

        expect(router.get).toHaveBeenCalledWith("/property-for-sale", {}, expect.anything());
        expect(screen.getByLabelText("Area / kota")).toHaveValue("");
    });

    it("folds the extra fields behind a button on mobile", async () => {
        render(<Harness />);
        const toggle = screen.getByRole("button", { name: /filter/i });

        expect(toggle).toHaveAttribute("aria-expanded", "false");
        await userEvent.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
    });
});

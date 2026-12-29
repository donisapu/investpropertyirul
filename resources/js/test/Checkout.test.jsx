import { fireEvent, render, screen } from "@testing-library/react";
import BookingPanel from "@/Components/Sale/BookingPanel";
import Checkout from "@/Pages/PropertyForSale/Checkout";
import { page, router } from "@/test/inertia";

vi.mock("@inertiajs/react", () => import("@/test/inertia"));
vi.mock("@/Layouts/PublicLayout", () => ({ default: ({ children }) => <main>{children}</main> }));

const property = {
    consignment_id: 7,
    name: "Villa Jual",
    loc: "Ubud",
    specs: { type: "Villa" },
    financials: { price: 750_000_000, ownership: "SHM" },
    images: [],
};
const booking = { state: "available", fee_percent: 1, fee_amount: 7_500_000, terms: null, invoice_hours: 24 };

beforeEach(() => {
    page.props = {};
    router.post.mockClear();
});

describe("booking checkout", () => {
    it("shows a guest the amount due and asks to log in before paying", () => {
        render(<Checkout property={property} booking={{ ...booking, viewer: "guest" }} />);

        expect(screen.getByText("Total bayar sekarang").nextSibling).toHaveTextContent("Rp 7.500.000");
        expect(screen.getByRole("link", { name: /Masuk & Bayar/ })).toHaveAttribute(
            "href",
            "/property-for-sale.book.login/7",
        );
        expect(screen.queryByRole("button", { name: /Bayar Sekarang/ })).toBeNull();
    });

    it("lets a member pay", () => {
        render(<Checkout property={property} booking={{ ...booking, viewer: "buyer" }} />);
        fireEvent.click(screen.getByRole("button", { name: /Bayar Sekarang/ }));

        expect(router.post.mock.calls[0][0]).toBe("/property-for-sale.book/7");
    });

    it("links the property page to the checkout for guests", () => {
        render(<BookingPanel booking={{ ...booking, viewer: "guest" }} consignmentId={7} whatsappUrl={null} />);

        expect(screen.getByRole("link", { name: /Booking Sekarang/ })).toHaveAttribute(
            "href",
            "/property-for-sale.checkout/7",
        );
    });
});

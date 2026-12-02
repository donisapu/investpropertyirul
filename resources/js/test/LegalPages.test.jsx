import { render, screen } from "@testing-library/react";
import RefundPolicy from "@/Pages/RefundPolicy";
import Contact, { displayPhone } from "@/Pages/Contact";
import TermsAndConditions from "@/Pages/TermAndConditions";
import PrivacyPolicy from "@/Pages/PrivacyPolicy";
import { page } from "@/test/inertia";

vi.mock("@inertiajs/react", () => import("@/test/inertia"));
vi.mock("@/Layouts/PublicLayout", () => ({ default: ({ children }) => <main>{children}</main> }));

describe("RefundPolicy", () => {
    it("states when the booking fee is refunded and when it is forfeited", () => {
        render(<RefundPolicy />);

        expect(screen.getByRole("heading", { name: /dikembalikan 100%/ })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: /hangus/ })).toBeInTheDocument();
        expect(screen.getByText(/1x24 jam/)).toBeInTheDocument();
    });
});

describe("Contact", () => {
    it("shows address, phone, email and hours from the settings", () => {
        page.props = {
            settings: {
                site_name: "Gain Properties",
                address: "The Kensington Office Tower Lt. 15, Jakarta Utara 14240",
                whatsapp: "6285117851818",
                email: "halo@example.com",
            },
        };

        render(<Contact />);

        expect(screen.getByText(/Kensington Office Tower/)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "0851-1785-1818" })).toHaveAttribute(
            "href",
            "https://wa.me/6285117851818",
        );
        expect(screen.getByRole("link", { name: "halo@example.com" })).toHaveAttribute(
            "href",
            "mailto:halo@example.com",
        );
        expect(screen.getByText(/08\.00 – 18\.00/)).toBeInTheDocument();
    });

    it("formats Indonesian numbers for display", () => {
        expect(displayPhone("+62 851 1785 1818")).toBe("0851-1785-1818");
    });
});

describe("legal pages", () => {
    // Payment providers review these pages: they must describe property sales only.
    it.each([
        ["Terms", TermsAndConditions],
        ["Privacy", PrivacyPolicy],
        ["Refund", RefundPolicy],
    ])("%s page says nothing about investment products", (_name, Page) => {
        const { container } = render(<Page />);
        const text = container.textContent.replace("PT Gemilang Arta Investasi", "");

        expect(text).not.toMatch(
            /investasi|investor|token|crowdfunding|urun dana|dividen|yield|imbal hasil|bagi hasil/i,
        );
    });
});

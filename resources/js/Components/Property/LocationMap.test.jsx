import { render, screen } from "@testing-library/react";
import LocationMap from "./LocationMap";

describe("LocationMap", () => {
    it("embeds the map and links to Google Maps", () => {
        render(<LocationMap map={{ embed_url: "https://maps.google.com/e", open_url: "https://maps.google.com/o" }} />);

        expect(screen.getByTitle("Peta lokasi")).toHaveAttribute("src", "https://maps.google.com/e");
        expect(screen.getByRole("link", { name: /Buka di Google Maps/ })).toHaveAttribute("rel", "noopener noreferrer");
    });

    it("keeps the link when Google will not embed the share URL", () => {
        render(<LocationMap map={{ embed_url: null, open_url: "https://maps.app.goo.gl/x" }} />);

        expect(screen.queryByTitle("Peta lokasi")).toBeNull();
        expect(screen.getByText("Pratinjau peta tidak tersedia")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Buka di Google Maps/ })).toBeInTheDocument();
    });

    it("renders nothing without a map", () => {
        const { container } = render(<LocationMap map={null} />);

        expect(container).toBeEmptyDOMElement();
    });
});

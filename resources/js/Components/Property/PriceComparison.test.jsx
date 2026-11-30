import { render, screen } from "@testing-library/react";
import PriceComparison from "./PriceComparison";

describe("PriceComparison", () => {
    it("shows both prices and how far below market the listing is", () => {
        render(<PriceComparison price={900_000_000} marketValue={1_000_000_000} />);

        expect(screen.getByText("Rp 900.000.000")).toBeInTheDocument();
        expect(screen.getByText("Rp 1.000.000.000")).toBeInTheDocument();
        expect(screen.getByText("Di bawah harga pasar (10.0%)")).toBeInTheDocument();
    });

    it("shows a dash and no analysis without a market value", () => {
        render(<PriceComparison price={900_000_000} marketValue={null} />);

        expect(screen.getByText("-")).toBeInTheDocument();
        expect(screen.queryByText(/harga pasar \(/)).toBeNull();
    });
});

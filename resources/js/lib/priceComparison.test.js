import { comparePrice } from "./priceComparison";

describe("comparePrice", () => {
    it("says how far below market a listing is", () => {
        expect(comparePrice(800, 1000)).toEqual({ percent: -20, below: true, barWidth: 20 });
    });

    it("says how far above market a listing is", () => {
        expect(comparePrice(1500, 1000)).toEqual({ percent: 50, below: false, barWidth: 50 });
    });

    it("caps the bar at full width", () => {
        expect(comparePrice(5000, 1000).barWidth).toBe(100);
    });

    it("has nothing to compare without a market value", () => {
        expect(comparePrice(1000, null)).toBeNull();
        expect(comparePrice(1000, 0)).toBeNull();
        expect(comparePrice(1000, "")).toBeNull();
    });
});

import { auctionStatus } from "./auctionStatus";

describe("auctionStatus", () => {
    it("marks running and upcoming auctions as open", () => {
        expect(auctionStatus("active")).toMatchObject({ label: "Berlangsung", finished: false });
        expect(auctionStatus("upcoming")).toMatchObject({ label: "Akan dibuka", finished: false });
    });

    it("marks every ended auction as finished", () => {
        for (const status of ["closed", "awaiting_payment", "defaulted", "completed", "no_winner"]) {
            expect(auctionStatus(status).finished).toBe(true);
        }
        expect(auctionStatus("closed").label).toBe("Sudah dilelang");
        expect(auctionStatus("completed").label).toBe("Terjual");
    });

    it("shows an unknown status as is", () => {
        expect(auctionStatus("weird")).toMatchObject({ label: "weird", finished: false });
    });
});

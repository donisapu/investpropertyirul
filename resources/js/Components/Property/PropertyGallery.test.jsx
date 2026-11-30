import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PropertyGallery from "./PropertyGallery";
import { PLACEHOLDER_IMAGE } from "@/lib/placeholder";

const photos = (n) => Array.from({ length: n }, (_, i) => ({ url: `/l${i + 1}.webp`, thumb_url: `/t${i + 1}.webp` }));

describe("PropertyGallery", () => {
    it("opens the viewer on a photo and steps through with buttons and keys", async () => {
        const user = userEvent.setup();
        render(<PropertyGallery images={photos(3)} name="Villa" />);

        await user.click(screen.getByRole("button", { name: "Lihat foto 2 dari 3" }));
        const dialog = screen.getByRole("dialog");
        expect(dialog.querySelector("img")).toHaveAttribute("src", "/l2.webp");
        expect(document.body.style.overflow).toBe("hidden");

        await user.click(screen.getByRole("button", { name: "Foto berikutnya" }));
        expect(screen.getByText("3 / 3")).toBeInTheDocument();

        fireEvent.keyDown(window, { key: "ArrowRight" });
        expect(screen.getByText("1 / 3")).toBeInTheDocument();

        fireEvent.keyDown(window, { key: "ArrowLeft" });
        expect(screen.getByText("3 / 3")).toBeInTheDocument();
    });

    it("closes with Escape and gives the page its scroll back", async () => {
        document.body.style.overflow = "auto";
        render(<PropertyGallery images={photos(2)} name="Villa" />);

        await userEvent.click(screen.getByRole("button", { name: "Lihat 2 foto" }));
        fireEvent.keyDown(window, { key: "Escape" });

        expect(screen.queryByRole("dialog")).toBeNull();
        expect(document.body.style.overflow).toBe("auto");
    });

    it("restores scroll when the page leaves with the viewer open", async () => {
        const { unmount } = render(<PropertyGallery images={photos(2)} name="Villa" />);
        await userEvent.click(screen.getByRole("button", { name: "Lihat 2 foto" }));

        unmount();

        expect(document.body.style.overflow).toBe("");
    });

    it("shows how many photos are hidden behind the last tile", () => {
        render(<PropertyGallery images={photos(6)} name="Villa" />);

        expect(screen.getByText("+2")).toBeInTheDocument();
    });

    it("shows the local placeholder when there are no photos, and no viewer", () => {
        render(<PropertyGallery images={[]} name="Villa" />);

        expect(screen.getByRole("img", { name: "Villa" })).toHaveAttribute("src", PLACEHOLDER_IMAGE);
        expect(screen.queryByText(/Lihat .* foto/)).toBeNull();
    });

    it("falls back to the placeholder when a photo fails to load", () => {
        render(<PropertyGallery images={photos(1)} name="Villa" />);
        const img = screen.getByRole("img", { name: "Villa" });

        fireEvent.error(img);

        expect(img).toHaveAttribute("src", PLACEHOLDER_IMAGE);
    });
});

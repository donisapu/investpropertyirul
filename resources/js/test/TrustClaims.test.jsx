import { render, screen } from "@testing-library/react";
import Footer from "@/Components/Welcome/Footer";
import Hero from "@/Components/Welcome/Hero";
import { page } from "@/test/inertia";

vi.mock("@inertiajs/react", () => import("@/test/inertia"));

const show = (features) => {
    page.props = { features };
    render(
        <>
            <Hero landings={{}} settings={{}} sliders={[]} />
            <Footer settings={{}} />
        </>,
    );
};

test("certification badges and homepage figures stay hidden while their flags are off", () => {
    show({});

    expect(screen.queryByAltText(/komdigi|KAN/i)).toBeNull();
    expect(screen.queryByText(/certified/i)).toBeNull();
    expect(screen.queryByText("98%")).toBeNull();
});

test("they come back when the flags are on", () => {
    show({ certifications: true, stats: true });

    expect(screen.getByAltText(/komdigi/i)).toBeInTheDocument();
    expect(screen.getByText("98%")).toBeInTheDocument();
});

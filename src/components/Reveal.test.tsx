import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Reveal, RevealLi, SectionTitle } from "./Reveal";
import { REVEAL_VARIANTS } from "@/lib/reveal/variants";

class NoopIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", NoopIntersectionObserver);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Reveal", () => {
  it("renders its children", () => {
    const { getByText } = render(<Reveal>content</Reveal>);
    expect(getByText("content")).toBeTruthy();
  });

  it("uses the scale variant by default", () => {
    const { container } = render(<Reveal>x</Reveal>);
    expect(container.firstElementChild?.getAttribute("data-reveal")).toBe("scale");
  });

  it.each(REVEAL_VARIANTS)("exposes the %s variant on the element", (variant) => {
    const { container } = render(<Reveal variant={variant}>x</Reveal>);
    expect(container.firstElementChild?.getAttribute("data-reveal")).toBe(variant);
  });

  it("forwards className to the element", () => {
    const { container } = render(<Reveal className="custom-class">x</Reveal>);
    expect(container.firstElementChild?.className).toContain("custom-class");
  });
});

describe("RevealLi", () => {
  it("renders a list item with the chosen variant", () => {
    const { container } = render(
      <ul>
        <RevealLi variant="flip">item</RevealLi>
      </ul>,
    );
    const li = container.querySelector("li");
    expect(li?.textContent).toBe("item");
    expect(li?.getAttribute("data-reveal")).toBe("flip");
  });

  it("defaults to the slide-left variant", () => {
    const { container } = render(
      <ul>
        <RevealLi>item</RevealLi>
      </ul>,
    );
    expect(container.querySelector("li")?.getAttribute("data-reveal")).toBe("slide-left");
  });
});

describe("SectionTitle", () => {
  beforeEach(() => {
    window.matchMedia = vi.fn(() => ({ matches: true })) as unknown as typeof window.matchMedia;
  });

  it("renders the index and title with the clip reveal and full text for screen readers", () => {
    const { container } = render(<SectionTitle index="02" title="projects" />);
    const root = container.firstElementChild;
    expect(root?.getAttribute("data-reveal")).toBe("clip");
    expect(container.querySelector("h2")?.textContent).toContain("projects");
    expect(container.textContent).toContain("[02]");
  });
});

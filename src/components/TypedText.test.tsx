import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TypedText } from "./TypedText";

type Callback = (entries: Array<{ isIntersecting: boolean; target: Element }>) => void;

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  constructor(private readonly callback: Callback) {
    MockIntersectionObserver.instances.push(this);
  }
  observe(target: Element) {
    this.target = target;
  }
  unobserve() {}
  disconnect() {}
  takeIntersection() {
    if (!this.target) return;
    this.callback([{ isIntersecting: true, target: this.target }]);
  }
  private target: Element | null = null;
}

function stubReducedMotion(matches: boolean) {
  window.matchMedia = vi.fn((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

/** Text currently shown to sighted users: the aria-hidden visible portion, without the invisible reserve or cursor. */
function visibleText(container: HTMLElement): string {
  const hidden = container.querySelector('[aria-hidden="true"]');
  if (!hidden) throw new Error("visible typed region not found");
  const reserve = hidden.querySelector(".invisible")?.textContent ?? "";
  return (hidden.textContent ?? "").replace(reserve, "").replace(/\u00a0/g, "");
}

function hasCursor(container: HTMLElement): boolean {
  return container.querySelector(".cursor") !== null;
}

beforeEach(() => {
  MockIntersectionObserver.instances = [];
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  stubReducedMotion(false);
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("TypedText", () => {
  it("keeps the full text available to screen readers and crawlers", () => {
    const { container } = render(<TypedText text="Fabian Ramos" immediate />);
    expect(container.textContent).toContain("Fabian Ramos");
    expect(container.querySelector(".sr-only")?.textContent).toBe("Fabian Ramos");
  });

  it("types one character per msPerChar when immediate", () => {
    const { container } = render(<TypedText text="hello" immediate msPerChar={50} />);
    expect(visibleText(container)).toBe("");

    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(visibleText(container)).toBe("h");

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(visibleText(container)).toBe("hel");
  });

  it("shows a blinking cursor while typing and removes it once finished", () => {
    const { container } = render(<TypedText text="hi" immediate msPerChar={20} />);
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(hasCursor(container)).toBe(true);

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(visibleText(container)).toBe("hi");
    expect(hasCursor(container)).toBe(false);
  });

  it("waits for the element to scroll into view when not immediate", () => {
    const { container } = render(<TypedText text="scroll" msPerChar={20} />);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(visibleText(container)).toBe("");

    act(() => {
      MockIntersectionObserver.instances.forEach((observer) => observer.takeIntersection());
    });
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(visibleText(container)).toBe("s");
  });

  it("shows the full text immediately when reduced motion is preferred", () => {
    stubReducedMotion(true);
    const { container } = render(<TypedText text="static" immediate />);
    expect(visibleText(container)).toBe("static");
    expect(hasCursor(container)).toBe(false);
  });

  it("handles empty text without ever showing a cursor", () => {
    const { container } = render(<TypedText text="" immediate />);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(visibleText(container)).toBe("");
    expect(hasCursor(container)).toBe(false);
  });

  it("applies the supplied className to the wrapper", () => {
    const { container } = render(<TypedText text="x" immediate className="text-accent" />);
    expect(container.firstElementChild?.className).toContain("text-accent");
  });

  it("does not crash when matchMedia is unavailable", () => {
    // @ts-expect-error simulating an environment without matchMedia
    delete window.matchMedia;
    const { container } = render(<TypedText text="ok" immediate msPerChar={10} />);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(visibleText(container)).toBe("ok");
  });
});

describe("TypedText start delay", () => {
  it("waits delayMs before the first character appears", () => {
    const { container } = render(
      <TypedText text="late" immediate delayMs={100} msPerChar={20} />,
    );
    act(() => {
      vi.advanceTimersByTime(90);
    });
    expect(visibleText(container)).toBe("");

    act(() => {
      vi.advanceTimersByTime(30);
    });
    expect(visibleText(container)).toBe("l");
  });

  it("skips the delay entirely under reduced motion", () => {
    stubReducedMotion(true);
    const { container } = render(
      <TypedText text="now" immediate delayMs={5000} />,
    );
    expect(visibleText(container)).toBe("now");
  });
});

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PortfolioGate } from "./PortfolioGate";
import { BOOT_SCRIPT, totalDuration } from "@/lib/boot/sequence";
import { HANDOFF_MODULES, HANDOFF_TOTAL_MS } from "@/lib/boot/handoff";

function setReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn((query: string) => ({
      matches: query.includes("prefers-reduced-motion") ? matches : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function renderGate() {
  return render(
    <PortfolioGate>
      <main>portfolio content</main>
    </PortfolioGate>,
  );
}

beforeEach(() => {
  setReducedMotion(false);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("PortfolioGate", () => {
  it("always renders the portfolio children (so content is in the HTML)", () => {
    renderGate();
    expect(screen.getByText("portfolio content")).toBeTruthy();
  });

  it("shows the terminal boot overlay on every visit", () => {
    renderGate();
    expect(screen.getByRole("status", { name: /loading portfolio/i })).toBeTruthy();
  });

  it("removes the overlay when the user skips", () => {
    renderGate();
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.queryByRole("status", { name: /loading portfolio/i })).toBeNull();
  });

  it("shows the overlay again on a remount in the same tab", () => {
    const first = renderGate();
    fireEvent.keyDown(window, { key: "Enter" });
    first.unmount();
    renderGate();
    expect(screen.getByRole("status", { name: /loading portfolio/i })).toBeTruthy();
  });

  it("does not show the overlay when the user prefers reduced motion", () => {
    setReducedMotion(true);
    renderGate();
    expect(screen.queryByRole("status", { name: /loading portfolio/i })).toBeNull();
  });

  it("does not throw when a skip happens", () => {
    renderGate();
    expect(() => {
      act(() => {
        fireEvent.keyDown(window, { key: "Escape" });
      });
    }).not.toThrow();
    expect(screen.queryByRole("status", { name: /loading portfolio/i })).toBeNull();
  });
});

describe("PortfolioGate handoff", () => {
  const BOOT_MS = totalDuration(BOOT_SCRIPT);
  const overlayStatus = () => screen.queryByRole("status", { name: /loading portfolio/i });

  function advance(ms: number) {
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  }

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout", "performance"],
    });
    setReducedMotion(false);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("moves into the handoff once the terminal script finishes", () => {
    renderGate();
    advance(BOOT_MS + 16);
    expect(screen.queryByText(/ssh ramjavi/)).toBeNull();
    expect(screen.getByText(`> mounting ${HANDOFF_MODULES[0]}...`)).toBeTruthy();
    expect(overlayStatus()).toBeTruthy();
  });

  it("keeps the portfolio mounted underneath the handoff", () => {
    renderGate();
    advance(BOOT_MS + 16);
    expect(screen.getByText("portfolio content")).toBeTruthy();
  });

  it("removes the overlay when the handoff completes", () => {
    renderGate();
    advance(BOOT_MS + 16);
    advance(HANDOFF_TOTAL_MS);
    expect(overlayStatus()).toBeNull();
  });

  it("skipping the terminal bypasses the handoff entirely", () => {
    renderGate();
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.queryByText(/mounting/)).toBeNull();
    expect(overlayStatus()).toBeNull();
  });
});

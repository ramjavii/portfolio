import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BootHandoff } from "./BootHandoff";
import { HANDOFF_MODULES, HANDOFF_TIMING, HANDOFF_TITLE, HANDOFF_TOTAL_MS } from "@/lib/boot/handoff";

let now = 0;
const clock = () => now;

function advance(ms: number) {
  act(() => {
    now += ms;
    vi.advanceTimersByTime(ms);
  });
}

function overlay(): HTMLElement {
  return screen.getByRole("status", { name: /loading portfolio/i }).parentElement as HTMLElement;
}

beforeEach(() => {
  vi.useFakeTimers();
  now = 0;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("BootHandoff", () => {
  it("shows the first module as being mounted immediately", () => {
    render(<BootHandoff onComplete={() => {}} clock={clock} />);
    expect(screen.getByText(`> mounting ${HANDOFF_MODULES[0]}...`)).toBeTruthy();
  });

  it("marks finished modules ok and moves the mounting line to the next module", () => {
    render(<BootHandoff onComplete={() => {}} clock={clock} />);
    advance(HANDOFF_TIMING.moduleMs + 1);
    expect(screen.getByText(`[ ok ] ${HANDOFF_MODULES[0]}`)).toBeTruthy();
    expect(screen.getByText(`> mounting ${HANDOFF_MODULES[1]}...`)).toBeTruthy();
  });

  it("lists every module, including those not yet started", () => {
    render(<BootHandoff onComplete={() => {}} clock={clock} />);
    for (const name of HANDOFF_MODULES) {
      expect(screen.getByText(name, { exact: false })).toBeTruthy();
    }
  });

  it("resolves the title to ramjavii.dev once the scramble completes", () => {
    render(<BootHandoff onComplete={() => {}} clock={clock} />);
    advance(HANDOFF_TOTAL_MS - HANDOFF_TIMING.fadeMs);
    expect(screen.getByText(HANDOFF_TITLE)).toBeTruthy();
  });

  it("fades the overlay out during the handoff", () => {
    render(<BootHandoff onComplete={() => {}} clock={clock} />);
    expect(overlay().style.opacity).toBe("1");
    advance(HANDOFF_TOTAL_MS - HANDOFF_TIMING.fadeMs / 2);
    const mid = Number(overlay().style.opacity);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
  });

  it("calls onComplete exactly once when the handoff finishes", () => {
    const onComplete = vi.fn();
    render(<BootHandoff onComplete={onComplete} clock={clock} />);
    advance(HANDOFF_TOTAL_MS - 16);
    expect(onComplete).not.toHaveBeenCalled();
    advance(100);
    expect(onComplete).toHaveBeenCalledTimes(1);
    advance(1000);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("completes immediately when the user presses Enter", () => {
    const onComplete = vi.fn();
    render(<BootHandoff onComplete={onComplete} clock={clock} />);
    fireEvent.keyDown(window, { key: "Enter" });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("never calls onComplete twice when skipped and then the timeline ends", () => {
    const onComplete = vi.fn();
    render(<BootHandoff onComplete={onComplete} clock={clock} />);
    fireEvent.keyDown(window, { key: "Enter" });
    advance(HANDOFF_TOTAL_MS + 1000);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("ignores a second skip input that arrives right after the first", () => {
    const onComplete = vi.fn();
    render(<BootHandoff onComplete={onComplete} clock={clock} />);
    fireEvent.keyDown(window, { key: "Enter" });
    fireEvent.click(window);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("ignores unrelated key presses", () => {
    const onComplete = vi.fn();
    render(<BootHandoff onComplete={onComplete} clock={clock} />);
    fireEvent.keyDown(window, { key: "q" });
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("stops timers and listeners after unmount", () => {
    const onComplete = vi.fn();
    const { unmount } = render(<BootHandoff onComplete={onComplete} clock={clock} />);
    unmount();
    fireEvent.keyDown(window, { key: "Enter" });
    advance(HANDOFF_TOTAL_MS + 1000);
    expect(onComplete).not.toHaveBeenCalled();
  });
});

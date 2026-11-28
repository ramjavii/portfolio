import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BootSequence } from "./BootSequence";
import type { BootEntry } from "@/lib/boot/types";

const entries: BootEntry[] = [
  { kind: "line", text: "booting kernel", tone: "info", durationMs: 100 },
  { kind: "type", text: "run", durationMs: 200 },
  { kind: "line", text: "access granted", tone: "accent", durationMs: 100 },
];
// total = 400ms

let now = 0;
const clock = () => now;

function advance(ms: number) {
  act(() => {
    now += ms;
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  now = 0;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("BootSequence", () => {
  it("renders the first entry immediately", () => {
    render(<BootSequence entries={entries} onComplete={() => {}} clock={clock} />);
    expect(screen.getByText("booting kernel")).toBeTruthy();
  });

  it("types text progressively as time passes", () => {
    render(<BootSequence entries={entries} onComplete={() => {}} clock={clock} />);
    advance(100); // type entry starts, 0 chars
    advance(100); // 50% through "run" -> "r"
    expect(screen.getByText(/^r$/)).toBeTruthy();
  });

  it("calls onComplete exactly once when the sequence finishes", () => {
    const onComplete = vi.fn();
    render(<BootSequence entries={entries} onComplete={onComplete} clock={clock} />);
    advance(300);
    expect(onComplete).not.toHaveBeenCalled();
    advance(200);
    expect(onComplete).toHaveBeenCalledTimes(1);
    advance(1000);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("shows the final line once complete", () => {
    render(<BootSequence entries={entries} onComplete={() => {}} clock={clock} />);
    advance(400);
    expect(screen.getByText("access granted")).toBeTruthy();
    expect(screen.getByText("run")).toBeTruthy();
  });

  it("renders a download progress bar for progress entries", () => {
    const withProgress: BootEntry[] = [
      { kind: "progress", label: "dl", durationMs: 100, totalBytes: 1024 },
    ];
    render(<BootSequence entries={withProgress} onComplete={() => {}} clock={clock} />);
    advance(50);
    expect(screen.getByText(/dl \[#{10}-{10}\] 50% 512 B\/1\.0 KB/)).toBeTruthy();
  });

  it("skips immediately and completes when the user presses Enter", () => {
    const onComplete = vi.fn();
    render(<BootSequence entries={entries} onComplete={onComplete} clock={clock} />);
    fireEvent.keyDown(window, { key: "Enter" });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("skips when the user presses Escape or Space", () => {
    const onComplete = vi.fn();
    render(<BootSequence entries={entries} onComplete={onComplete} clock={clock} />);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("ignores unrelated key presses", () => {
    const onComplete = vi.fn();
    render(<BootSequence entries={entries} onComplete={onComplete} clock={clock} />);
    fireEvent.keyDown(window, { key: "a" });
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("skips when the user clicks the screen", () => {
    const onComplete = vi.fn();
    render(<BootSequence entries={entries} onComplete={onComplete} clock={clock} />);
    fireEvent.click(window);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("reports 'finished' when the script runs to the end", () => {
    const onComplete = vi.fn();
    render(<BootSequence entries={entries} onComplete={onComplete} clock={clock} />);
    advance(400);
    expect(onComplete).toHaveBeenCalledWith("finished");
  });

  it("reports 'skipped' when the user skips", () => {
    const onComplete = vi.fn();
    render(<BootSequence entries={entries} onComplete={onComplete} clock={clock} />);
    fireEvent.keyDown(window, { key: "Enter" });
    expect(onComplete).toHaveBeenCalledWith("skipped");
  });

  it("never calls onComplete twice even if skipped and then finished", () => {
    const onComplete = vi.fn();
    render(<BootSequence entries={entries} onComplete={onComplete} clock={clock} />);
    fireEvent.keyDown(window, { key: "Enter" });
    fireEvent.keyDown(window, { key: "Enter" });
    advance(1000);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("stops listening for input and timers after unmount", () => {
    const onComplete = vi.fn();
    const { unmount } = render(
      <BootSequence entries={entries} onComplete={onComplete} clock={clock} />,
    );
    unmount();
    fireEvent.keyDown(window, { key: "Enter" });
    advance(1000);
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("completes immediately for an empty script", () => {
    const onComplete = vi.fn();
    render(<BootSequence entries={[]} onComplete={onComplete} clock={clock} />);
    advance(16);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("exposes a screen-reader label without spamming per-character updates", () => {
    render(<BootSequence entries={entries} onComplete={() => {}} clock={clock} />);
    const region = screen.getByRole("status", { name: /loading portfolio/i });
    expect(region).toBeTruthy();
    expect(region.getAttribute("aria-live")).toBe("off");
  });
});

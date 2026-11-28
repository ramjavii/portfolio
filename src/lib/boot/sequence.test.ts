import { describe, expect, it } from "vitest";
import type { BootEntry } from "./types";
import {
  BOOT_SCRIPT,
  formatBytes,
  getBootState,
  renderProgressBar,
  totalDuration,
} from "./sequence";

const entries: BootEntry[] = [
  { kind: "line", text: "first", tone: "ok", durationMs: 100 },
  { kind: "type", text: "abcd", durationMs: 400 },
  { kind: "progress", label: "dl", durationMs: 1000, totalBytes: 2048 },
];

describe("totalDuration", () => {
  it("sums all entry durations", () => {
    expect(totalDuration(entries)).toBe(1500);
  });

  it("returns 0 for an empty script", () => {
    expect(totalDuration([])).toBe(0);
  });
});

describe("getBootState", () => {
  it("renders nothing and is done immediately for an empty script", () => {
    expect(getBootState([], 0)).toEqual({ rendered: [], done: true });
  });

  it("shows only the first entry at t=0 and is not done", () => {
    const state = getBootState(entries, 0);
    expect(state.rendered).toHaveLength(1);
    expect(state.done).toBe(false);
  });

  it("shows line entries fully as soon as they start", () => {
    const state = getBootState(entries, 0);
    expect(state.rendered[0]).toEqual({
      kind: "line",
      text: "first",
      tone: "ok",
      progress: 1,
    });
  });

  it("types a type entry one character at a time", () => {
    // type entry starts at 100ms, lasts 400ms, text length 4 -> 1 char per 100ms
    expect(getBootState(entries, 100).rendered[1]).toMatchObject({
      kind: "type",
      text: "",
      progress: 0,
    });
    expect(getBootState(entries, 200).rendered[1]).toMatchObject({
      text: "a",
      progress: 0.25,
    });
    expect(getBootState(entries, 300).rendered[1]).toMatchObject({
      text: "ab",
      progress: 0.5,
    });
  });

  it("does not render a type entry before its start time", () => {
    expect(getBootState(entries, 99).rendered).toHaveLength(1);
  });

  it("renders a progress bar with percent and transferred bytes", () => {
    // progress starts at 500ms, lasts 1000ms, total 2048 bytes
    const state = getBootState(entries, 1000);
    const progress = state.rendered[2];
    expect(progress.kind).toBe("progress");
    expect(progress.percent).toBe(50);
    expect(progress.progress).toBe(0.5);
    expect(progress.text).toBe(
      `dl ${renderProgressBar(50, 20)} 50% 1.0 KB/2.0 KB`,
    );
  });

  it("clamps negative elapsed time to zero", () => {
    expect(getBootState(entries, -500)).toEqual(getBootState(entries, 0));
  });

  it("is done once elapsed reaches the total duration, with everything complete", () => {
    const state = getBootState(entries, 1500);
    expect(state.done).toBe(true);
    expect(state.rendered[1].text).toBe("abcd");
    expect(state.rendered[2].percent).toBe(100);
    expect(state.rendered[2].text).toBe(
      `dl ${renderProgressBar(100, 20)} 100% 2.0 KB/2.0 KB`,
    );
  });

  it("is not done one millisecond before the end", () => {
    expect(getBootState(entries, 1499).done).toBe(false);
  });

  it("clamps progress past the end of an entry to 1", () => {
    const state = getBootState(entries, 99999);
    expect(state.rendered.every((r) => r.progress <= 1)).toBe(true);
  });

  it("gives a zero-duration entry full completion as soon as it starts", () => {
    const zero: BootEntry[] = [{ kind: "type", text: "x", durationMs: 0 }];
    expect(getBootState(zero, 0)).toEqual({
      rendered: [{ kind: "type", text: "x", progress: 1 }],
      done: true,
    });
  });
});

describe("renderProgressBar", () => {
  it("renders an empty bar at 0%", () => {
    expect(renderProgressBar(0, 10)).toBe("[----------]");
  });

  it("renders a full bar at 100%", () => {
    expect(renderProgressBar(100, 10)).toBe("[##########]");
  });

  it("renders half a bar at 50%", () => {
    expect(renderProgressBar(50, 10)).toBe("[#####-----]");
  });

  it("clamps out-of-range percentages", () => {
    expect(renderProgressBar(-20, 4)).toBe("[----]");
    expect(renderProgressBar(250, 4)).toBe("[####]");
  });

  it("treats NaN as 0%", () => {
    expect(renderProgressBar(Number.NaN, 4)).toBe("[----]");
  });

  it("renders an empty pair of brackets for width 0", () => {
    expect(renderProgressBar(50, 0)).toBe("[]");
  });

  it("throws a RangeError for a negative width", () => {
    expect(() => renderProgressBar(50, -1)).toThrow(RangeError);
  });
});

describe("formatBytes", () => {
  it("formats bytes below 1 KB as whole bytes", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1023)).toBe("1023 B");
  });

  it("formats KB, MB and GB with one decimal", () => {
    expect(formatBytes(1024)).toBe("1.0 KB");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(2_516_582)).toBe("2.4 MB");
    expect(formatBytes(3 * 1024 ** 3)).toBe("3.0 GB");
  });

  it("throws a RangeError for negative sizes", () => {
    expect(() => formatBytes(-1)).toThrow(RangeError);
  });
});

describe("BOOT_SCRIPT", () => {
  it("has a positive duration for every entry", () => {
    expect(BOOT_SCRIPT.length).toBeGreaterThan(0);
    for (const entry of BOOT_SCRIPT) {
      expect(entry.durationMs).toBeGreaterThan(0);
    }
  });

  it("lasts between 5 and 12 seconds so it stays smooth, not tedious", () => {
    const total = totalDuration(BOOT_SCRIPT);
    expect(total).toBeGreaterThanOrEqual(5000);
    expect(total).toBeLessThanOrEqual(12000);
  });

  it("contains a download progress entry", () => {
    expect(BOOT_SCRIPT.some((e) => e.kind === "progress")).toBe(true);
  });

  it("ends with an access granted line", () => {
    const last = BOOT_SCRIPT[BOOT_SCRIPT.length - 1];
    expect(last).toMatchObject({ kind: "line", tone: "accent" });
    expect(last.kind === "line" && last.text).toContain("access granted");
  });
});

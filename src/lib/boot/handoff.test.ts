import { describe, expect, it } from "vitest";
import {
  HANDOFF_CHROMA_MAX_PX,
  HANDOFF_JITTER_MAX_PX,
  HANDOFF_MODULES,
  HANDOFF_TIMING,
  HANDOFF_TITLE,
  HANDOFF_TOTAL_MS,
  createRng,
  getHandoffFrame,
  glitchCurve,
  scrambleText,
} from "./handoff";

const SCRAMBLE_START = HANDOFF_MODULES.length * HANDOFF_TIMING.moduleMs;
const SCRAMBLE_END = SCRAMBLE_START + HANDOFF_TIMING.scrambleMs;
const FADE_START = SCRAMBLE_END;
const FADE_END = FADE_START + HANDOFF_TIMING.fadeMs;

describe("createRng", () => {
  it("produces the same sequence for the same seed", () => {
    const a = createRng(42);
    const b = createRng(42);
    const seqA = [a(), a(), a()];
    const seqB = [b(), b(), b()];
    expect(seqA).toEqual(seqB);
  });

  it("produces different sequences for different seeds", () => {
    const a = createRng(1);
    const b = createRng(2);
    expect(a()).not.toBe(b());
  });

  it("always returns values in [0, 1)", () => {
    const rng = createRng(7);
    for (let i = 0; i < 1000; i += 1) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe("scrambleText", () => {
  it("returns the target unchanged when fully resolved", () => {
    expect(scrambleText("ramjavii.dev", 1, createRng(1))).toBe("ramjavii.dev");
  });

  it("returns an empty string for an empty target", () => {
    expect(scrambleText("", 0.5, createRng(1))).toBe("");
  });

  it("preserves length at every progress value", () => {
    for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
      expect(scrambleText("ramjavii.dev", progress, createRng(3))).toHaveLength(12);
    }
  });

  it("keeps the leading characters resolved proportionally to progress", () => {
    const text = scrambleText("abcdefgh", 0.5, createRng(9));
    expect(text.slice(0, 4)).toBe("abcd");
    expect(text.slice(4)).not.toBe("efgh");
  });

  it("fills unresolved characters from the scramble charset and keeps spaces", () => {
    const text = scrambleText("a b", 0, createRng(5));
    expect(text[1]).toBe(" ");
    expect(text[0]).toMatch(/[^ ]/);
  });

  it("clamps progress below 0 to fully scrambled", () => {
    const text = scrambleText("abc", -5, createRng(2));
    expect(text).toHaveLength(3);
    expect(text).not.toBe("abc");
  });

  it("clamps progress above 1 to fully resolved", () => {
    expect(scrambleText("abc", 9, createRng(2))).toBe("abc");
  });

  it("is deterministic for the same rng seed", () => {
    expect(scrambleText("ramjavii.dev", 0.3, createRng(11))).toBe(
      scrambleText("ramjavii.dev", 0.3, createRng(11)),
    );
  });
});

describe("glitchCurve", () => {
  it("is 0 at the ends of the fade", () => {
    expect(glitchCurve(0)).toBe(0);
    expect(glitchCurve(1)).toBe(0);
  });

  it("peaks inside the fade and stays within [0, 1]", () => {
    const samples = Array.from({ length: 101 }, (_, i) => glitchCurve(i / 100));
    const peak = Math.max(...samples);
    expect(peak).toBeGreaterThan(0.9);
    expect(peak).toBeLessThanOrEqual(1);
    expect(Math.min(...samples)).toBeGreaterThanOrEqual(0);
  });

  it("clamps out-of-range inputs", () => {
    expect(glitchCurve(-1)).toBe(0);
    expect(glitchCurve(2)).toBe(0);
  });
});

describe("getHandoffFrame", () => {
  it("starts with every module pending except the first loading", () => {
    const frame = getHandoffFrame(0);
    expect(frame.done).toBe(false);
    expect(frame.modules.map((m) => m.name)).toEqual([...HANDOFF_MODULES]);
    expect(frame.modules[0].status).toBe("loading");
    expect(frame.modules.slice(1).every((m) => m.status === "pending")).toBe(true);
  });

  it("marks a module ok once its slot has passed and moves to the next", () => {
    const frame = getHandoffFrame(HANDOFF_TIMING.moduleMs + 1);
    expect(frame.modules[0].status).toBe("ok");
    expect(frame.modules[1].status).toBe("loading");
  });

  it("has every module ok before the title scramble ends", () => {
    const frame = getHandoffFrame(SCRAMBLE_START);
    expect(frame.modules.every((m) => m.status === "ok")).toBe(true);
  });

  it("keeps the overlay fully opaque and glitch-free before the fade", () => {
    const frame = getHandoffFrame(FADE_START - 1);
    expect(frame.overlayOpacity).toBe(1);
    expect(frame.glitch).toBe(0);
    expect(frame.jitterPx).toBe(0);
    expect(frame.chromaPx).toBe(0);
  });

  it("resolves the title to the final text when the scramble completes", () => {
    expect(getHandoffFrame(SCRAMBLE_END).title).toBe(HANDOFF_TITLE);
  });

  it("does not resolve the title early", () => {
    expect(getHandoffFrame(SCRAMBLE_START + 10).title).not.toBe(HANDOFF_TITLE);
  });

  it("fades the overlay monotonically from 1 to 0 during the fade", () => {
    let previous = 1;
    for (let t = FADE_START; t <= FADE_END; t += 20) {
      const { overlayOpacity } = getHandoffFrame(t);
      expect(overlayOpacity).toBeLessThanOrEqual(previous);
      expect(overlayOpacity).toBeGreaterThanOrEqual(0);
      previous = overlayOpacity;
    }
    expect(getHandoffFrame(FADE_END).overlayOpacity).toBe(0);
  });

  it("applies glitch during the fade and bounds jitter and chroma", () => {
    const mid = getHandoffFrame(FADE_START + HANDOFF_TIMING.fadeMs * 0.3);
    expect(mid.glitch).toBeGreaterThan(0);
    for (let t = FADE_START; t <= FADE_END; t += 16) {
      const frame = getHandoffFrame(t);
      expect(Math.abs(frame.jitterPx)).toBeLessThanOrEqual(HANDOFF_JITTER_MAX_PX);
      expect(frame.chromaPx).toBeGreaterThanOrEqual(0);
      expect(frame.chromaPx).toBeLessThanOrEqual(HANDOFF_CHROMA_MAX_PX);
      expect(frame.scanlineTopPct).toBeGreaterThanOrEqual(0);
      expect(frame.scanlineTopPct).toBeLessThanOrEqual(100);
    }
  });

  it("is done exactly at the total duration", () => {
    expect(getHandoffFrame(HANDOFF_TOTAL_MS - 1).done).toBe(false);
    expect(getHandoffFrame(HANDOFF_TOTAL_MS).done).toBe(true);
    expect(getHandoffFrame(HANDOFF_TOTAL_MS + 5000).done).toBe(true);
  });

  it("total duration equals the sum of its phases", () => {
    expect(HANDOFF_TOTAL_MS).toBe(FADE_END);
  });

  it("treats negative and non-finite elapsed time as the start", () => {
    expect(getHandoffFrame(-100)).toEqual(getHandoffFrame(0));
    expect(getHandoffFrame(Number.NaN)).toEqual(getHandoffFrame(0));
  });

  it("is deterministic for the same elapsed time and seed", () => {
    expect(getHandoffFrame(FADE_START + 100, 5)).toEqual(getHandoffFrame(FADE_START + 100, 5));
  });
});

import { describe, expect, it } from "vitest";
import {
  REVEAL_VARIANTS,
  getRevealMotion,
  pickRevealVariant,
  type RevealVariant,
} from "./variants";

describe("pickRevealVariant", () => {
  it("returns the first variant for index 0", () => {
    expect(pickRevealVariant(0)).toBe(REVEAL_VARIANTS[0]);
  });

  it("cycles through every variant in order", () => {
    const picked = REVEAL_VARIANTS.map((_, i) => pickRevealVariant(i));
    expect(picked).toEqual([...REVEAL_VARIANTS]);
  });

  it("wraps around when the index exceeds the variant count", () => {
    expect(pickRevealVariant(REVEAL_VARIANTS.length)).toBe(REVEAL_VARIANTS[0]);
    expect(pickRevealVariant(REVEAL_VARIANTS.length * 3 + 2)).toBe(REVEAL_VARIANTS[2]);
  });

  it("throws RangeError for negative, fractional, or non-finite indexes", () => {
    expect(() => pickRevealVariant(-1)).toThrow(RangeError);
    expect(() => pickRevealVariant(1.5)).toThrow(RangeError);
    expect(() => pickRevealVariant(Number.NaN)).toThrow(RangeError);
    expect(() => pickRevealVariant(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("REVEAL_VARIANTS", () => {
  it("has at least five distinct animation families", () => {
    expect(new Set(REVEAL_VARIANTS).size).toBeGreaterThanOrEqual(5);
  });
});

describe("getRevealMotion", () => {
  it.each(REVEAL_VARIANTS)("%s never fades up from below", (variant) => {
    const { initial } = getRevealMotion(variant);
    expect(initial).not.toHaveProperty("y");
  });

  it.each(REVEAL_VARIANTS)("%s ends fully visible and un-offset", (variant) => {
    const { whileInView } = getRevealMotion(variant);
    expect(whileInView).toMatchObject({ opacity: 1 });
  });

  it.each(REVEAL_VARIANTS)("%s starts hidden (opacity 0 or clipped)", (variant) => {
    const { initial } = getRevealMotion(variant);
    const hiddenByOpacity = initial.opacity === 0;
    const hiddenByClip = typeof initial.clipPath === "string";
    expect(hiddenByOpacity || hiddenByClip).toBe(true);
  });

  it("gives each variant a different initial state", () => {
    const signatures = REVEAL_VARIANTS.map((v) => JSON.stringify(getRevealMotion(v).initial));
    expect(new Set(signatures).size).toBe(REVEAL_VARIANTS.length);
  });

  it("applies the delay to the transition", () => {
    expect(getRevealMotion("scale", 0.35).transition).toMatchObject({ delay: 0.35 });
  });

  it("defaults the delay to zero", () => {
    expect(getRevealMotion("scale").transition).toMatchObject({ delay: 0 });
  });

  it("throws RangeError for a negative or non-finite delay", () => {
    expect(() => getRevealMotion("clip", -0.1)).toThrow(RangeError);
    expect(() => getRevealMotion("clip", Number.NaN)).toThrow(RangeError);
  });

  it("throws for an unknown variant", () => {
    expect(() => getRevealMotion("fade-up" as RevealVariant)).toThrow();
  });

  it("returns a fresh object on every call (no shared mutable state)", () => {
    const a = getRevealMotion("flip");
    const b = getRevealMotion("flip");
    expect(a).not.toBe(b);
    expect(a.initial).not.toBe(b.initial);
  });
});

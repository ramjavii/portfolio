import { describe, expect, it } from "vitest";
import { shouldPlayBoot } from "./gate";

describe("shouldPlayBoot", () => {
  it("plays the boot on every visit", () => {
    expect(shouldPlayBoot({ reducedMotion: false })).toBe(true);
  });

  it("plays the boot again on a reload in the same tab", () => {
    expect(shouldPlayBoot({ reducedMotion: false })).toBe(true);
    expect(shouldPlayBoot({ reducedMotion: false })).toBe(true);
  });

  it("skips the boot when the user prefers reduced motion", () => {
    expect(shouldPlayBoot({ reducedMotion: true })).toBe(false);
  });
});

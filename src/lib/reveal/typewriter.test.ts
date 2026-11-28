import { describe, expect, it } from "vitest";
import {
  DEFAULT_MS_PER_CHAR,
  MAX_TYPING_MS,
  MIN_MS_PER_CHAR,
  getMsPerChar,
  getTypedLength,
  getTypedText,
} from "./typewriter";

describe("getTypedLength", () => {
  it("is zero before the first tick", () => {
    expect(getTypedLength(10, 0, 30)).toBe(0);
    expect(getTypedLength(10, 29, 30)).toBe(0);
  });

  it("advances one character per msPerChar", () => {
    expect(getTypedLength(10, 30, 30)).toBe(1);
    expect(getTypedLength(10, 299, 30)).toBe(9);
    expect(getTypedLength(10, 300, 30)).toBe(10);
  });

  it("clamps at the total length", () => {
    expect(getTypedLength(10, 10_000, 30)).toBe(10);
  });

  it("treats a non-finite elapsed time as zero", () => {
    expect(getTypedLength(10, Number.NaN, 30)).toBe(0);
  });

  it("treats negative elapsed time as zero", () => {
    expect(getTypedLength(10, -500, 30)).toBe(0);
  });

  it("returns zero for an empty string", () => {
    expect(getTypedLength(0, 1000, 30)).toBe(0);
  });

  it("throws RangeError for a non-positive or non-finite msPerChar", () => {
    expect(() => getTypedLength(5, 100, 0)).toThrow(RangeError);
    expect(() => getTypedLength(5, 100, -1)).toThrow(RangeError);
    expect(() => getTypedLength(5, 100, Number.NaN)).toThrow(RangeError);
  });

  it("throws RangeError for a negative total", () => {
    expect(() => getTypedLength(-1, 100, 30)).toThrow(RangeError);
  });
});

describe("getTypedText", () => {
  it("returns an empty string before typing starts", () => {
    expect(getTypedText("hello", 0, 30)).toBe("");
  });

  it("reveals the text one character at a time", () => {
    expect(getTypedText("hello", 30, 30)).toBe("h");
    expect(getTypedText("hello", 60, 30)).toBe("he");
    expect(getTypedText("hello", 120, 30)).toBe("hell");
  });

  it("returns the full text once elapsed time covers it", () => {
    expect(getTypedText("hello", 5000, 30)).toBe("hello");
  });

  it("returns an empty string for empty input", () => {
    expect(getTypedText("", 5000, 30)).toBe("");
  });

  it("never splits a surrogate pair (emoji stays whole)", () => {
    expect(getTypedText("a😀b", 30, 30)).toBe("a");
    expect(getTypedText("a😀b", 60, 30)).toBe("a😀");
    expect(getTypedText("a😀b", 90, 30)).toBe("a😀b");
  });

  it("handles accented and multi-script characters", () => {
    expect(getTypedText("héllo", 60, 30)).toBe("hé");
  });
});

describe("getMsPerChar", () => {
  it("uses the preferred speed for short text", () => {
    expect(getMsPerChar(10)).toBe(DEFAULT_MS_PER_CHAR);
    expect(getMsPerChar(10, 40)).toBe(40);
  });

  it("speeds up long text so the whole typing run stays under the cap", () => {
    const speed = getMsPerChar(400);
    expect(speed).toBeLessThan(DEFAULT_MS_PER_CHAR);
    expect(speed * 400).toBeLessThanOrEqual(MAX_TYPING_MS + 1e-9);
  });

  it("never goes faster than the minimum per-character speed", () => {
    expect(getMsPerChar(100_000)).toBe(MIN_MS_PER_CHAR);
  });

  it("returns the preferred speed for empty text", () => {
    expect(getMsPerChar(0)).toBe(DEFAULT_MS_PER_CHAR);
  });

  it("throws RangeError for invalid inputs", () => {
    expect(() => getMsPerChar(-1)).toThrow(RangeError);
    expect(() => getMsPerChar(5, 0)).toThrow(RangeError);
    expect(() => getMsPerChar(5, Number.NaN)).toThrow(RangeError);
    expect(() => getMsPerChar(5, 18, 0)).toThrow(RangeError);
  });
});

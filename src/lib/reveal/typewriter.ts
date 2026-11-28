export const DEFAULT_MS_PER_CHAR = 18;
/** Upper bound on how long any single line may take to finish typing. */
export const MAX_TYPING_MS = 2400;
export const MIN_MS_PER_CHAR = 4;

function assertPositiveFinite(name: string, value: number): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number, got ${value}`);
  }
}

/** Number of characters (code points) revealed after `elapsedMs` of typing. */
export function getTypedLength(totalChars: number, elapsedMs: number, msPerChar: number): number {
  if (!Number.isInteger(totalChars) || totalChars < 0) {
    throw new RangeError(`totalChars must be a non-negative integer, got ${totalChars}`);
  }
  assertPositiveFinite("msPerChar", msPerChar);
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  return Math.min(totalChars, Math.floor(elapsed / msPerChar));
}

/** Prefix of `text` visible after `elapsedMs`, split by code point so emoji are never cut. */
export function getTypedText(text: string, elapsedMs: number, msPerChar: number): string {
  const chars = Array.from(text);
  const visible = getTypedLength(chars.length, elapsedMs, msPerChar);
  return chars.slice(0, visible).join("");
}

/**
 * Per-character delay for a line of `totalChars`: the preferred speed for short text,
 * sped up as needed so long text finishes within `maxTotalMs`.
 */
export function getMsPerChar(
  totalChars: number,
  preferred: number = DEFAULT_MS_PER_CHAR,
  maxTotalMs: number = MAX_TYPING_MS,
): number {
  if (!Number.isInteger(totalChars) || totalChars < 0) {
    throw new RangeError(`totalChars must be a non-negative integer, got ${totalChars}`);
  }
  assertPositiveFinite("preferred", preferred);
  assertPositiveFinite("maxTotalMs", maxTotalMs);
  if (totalChars === 0) return preferred;
  return Math.min(preferred, Math.max(MIN_MS_PER_CHAR, maxTotalMs / totalChars));
}

export type HandoffModuleStatus = "pending" | "loading" | "ok";

export type HandoffModule = {
  name: string;
  status: HandoffModuleStatus;
};

export type HandoffFrame = {
  done: boolean;
  /** 1 while the terminal is fully visible, falls to 0 as the portfolio shows through. */
  overlayOpacity: number;
  /** 0..1 intensity of the glitch effect. */
  glitch: number;
  /** Title text, partially decrypted from random characters. */
  title: string;
  modules: HandoffModule[];
  /** Horizontal jitter in px, signed, bounded by HANDOFF_JITTER_MAX_PX. */
  jitterPx: number;
  /** RGB-split offset in px, non-negative, bounded by HANDOFF_CHROMA_MAX_PX. */
  chromaPx: number;
  /** Position of the sweeping scanline, 0..100. */
  scanlineTopPct: number;
};

export type HandoffTiming = {
  moduleMs: number;
  scrambleMs: number;
  fadeMs: number;
};

export const HANDOFF_MODULES: readonly string[] = [
  "about",
  "projects",
  "experience",
  "skills",
  "contact",
];
export const HANDOFF_TITLE = "ramjavii.dev";
export const HANDOFF_TIMING: HandoffTiming = {
  moduleMs: 160,
  scrambleMs: 500,
  fadeMs: 700,
};
export const HANDOFF_TOTAL_MS =
  HANDOFF_MODULES.length * HANDOFF_TIMING.moduleMs +
  HANDOFF_TIMING.scrambleMs +
  HANDOFF_TIMING.fadeMs;
export const HANDOFF_JITTER_MAX_PX = 14;
export const HANDOFF_CHROMA_MAX_PX = 6;

const SCRAMBLE_CHARSET = "01#$%&*<>/\\|{}[]";
const DEFAULT_SEED = 1337;
const JITTER_STEP_MS = 32;
const SCRAMBLE_STEP_MS = 40;
const GLITCH_PEAK = 0.3;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Mulberry32: small, fast, deterministic PRNG. Returns values in [0, 1). */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Resolves `target` left-to-right as `progress` grows. Unresolved, non-space
 * characters are drawn from the scramble charset so the text "decrypts".
 */
export function scrambleText(target: string, progress: number, rng: () => number): string {
  const resolved = Math.floor(clamp01(progress) * target.length);
  let out = "";
  for (let i = 0; i < target.length; i += 1) {
    const char = target[i];
    if (i < resolved || char === " ") {
      out += char;
    } else {
      out += SCRAMBLE_CHARSET[Math.floor(rng() * SCRAMBLE_CHARSET.length)];
    }
  }
  return out;
}

/** Glitch intensity over the fade: ramps up to a peak, then decays to 0. */
export function glitchCurve(t: number): number {
  if (t <= 0 || t >= 1) return 0;
  return t < GLITCH_PEAK ? t / GLITCH_PEAK : (1 - t) / (1 - GLITCH_PEAK);
}

function moduleStatus(index: number, elapsed: number): HandoffModuleStatus {
  const start = index * HANDOFF_TIMING.moduleMs;
  if (elapsed >= start + HANDOFF_TIMING.moduleMs) return "ok";
  if (elapsed >= start) return "loading";
  return "pending";
}

/**
 * Pure timeline for the terminal-to-portfolio handoff. Given elapsed time it
 * returns everything the view needs for that frame. Randomness is seeded and
 * quantised to animation steps, so frames are deterministic and jitter is visible.
 */
export function getHandoffFrame(elapsedMs: number, seed: number = DEFAULT_SEED): HandoffFrame {
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const scrambleStart = HANDOFF_MODULES.length * HANDOFF_TIMING.moduleMs;
  const fadeStart = scrambleStart + HANDOFF_TIMING.scrambleMs;

  const scrambleProgress = clamp01((elapsed - scrambleStart) / HANDOFF_TIMING.scrambleMs);
  const fadeProgress = clamp01((elapsed - fadeStart) / HANDOFF_TIMING.fadeMs);
  const glitch = glitchCurve(fadeProgress);

  const titleRng = createRng(seed + Math.floor(elapsed / SCRAMBLE_STEP_MS));
  const jitterRng = createRng(seed * 31 + Math.floor(elapsed / JITTER_STEP_MS));

  return {
    done: elapsed >= HANDOFF_TOTAL_MS,
    overlayOpacity: 1 - smoothstep(fadeProgress),
    glitch,
    title: scrambleText(HANDOFF_TITLE, scrambleProgress, titleRng),
    modules: HANDOFF_MODULES.map((name, index) => ({
      name,
      status: moduleStatus(index, elapsed),
    })),
    jitterPx: glitch === 0 ? 0 : (jitterRng() * 2 - 1) * glitch * HANDOFF_JITTER_MAX_PX,
    chromaPx: glitch * HANDOFF_CHROMA_MAX_PX,
    scanlineTopPct: fadeProgress * 100,
  };
}

import type { TargetAndTransition, Transition } from "motion/react";

export const REVEAL_VARIANTS = [
  "slide-left",
  "slide-right",
  "scale",
  "clip",
  "flip",
  "zoom-blur",
] as const;

export type RevealVariant = (typeof REVEAL_VARIANTS)[number];

export type RevealMotion = {
  initial: TargetAndTransition;
  whileInView: TargetAndTransition;
  transition: Transition;
};

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
const DURATION_S = 0.7;
const FLIP_PERSPECTIVE_PX = 900;

// No variant fades up from below: every entrance comes from a different direction or effect.
const VARIANT_STATES: Record<
  RevealVariant,
  { initial: TargetAndTransition; whileInView: TargetAndTransition }
> = {
  "slide-left": {
    initial: { opacity: 0, x: -56 },
    whileInView: { opacity: 1, x: 0 },
  },
  "slide-right": {
    initial: { opacity: 0, x: 56 },
    whileInView: { opacity: 1, x: 0 },
  },
  scale: {
    initial: { opacity: 0, scale: 0.88 },
    whileInView: { opacity: 1, scale: 1 },
  },
  clip: {
    initial: { opacity: 1, clipPath: "inset(0 100% 0 0)" },
    whileInView: { opacity: 1, clipPath: "inset(0 0% 0 0)" },
  },
  flip: {
    initial: { opacity: 0, rotateX: -75, transformPerspective: FLIP_PERSPECTIVE_PX },
    whileInView: { opacity: 1, rotateX: 0, transformPerspective: FLIP_PERSPECTIVE_PX },
  },
  "zoom-blur": {
    initial: { opacity: 0, scale: 1.2, filter: "blur(10px)" },
    whileInView: { opacity: 1, scale: 1, filter: "blur(0px)" },
  },
};

export function pickRevealVariant(index: number): RevealVariant {
  if (!Number.isInteger(index) || index < 0) {
    throw new RangeError(`index must be a non-negative integer, got ${index}`);
  }
  return REVEAL_VARIANTS[index % REVEAL_VARIANTS.length];
}

export function getRevealMotion(variant: RevealVariant, delay = 0): RevealMotion {
  const state = VARIANT_STATES[variant];
  if (!state) {
    throw new Error(`unknown reveal variant: ${String(variant)}`);
  }
  if (!Number.isFinite(delay) || delay < 0) {
    throw new RangeError(`delay must be a non-negative finite number, got ${delay}`);
  }
  return {
    initial: { ...state.initial },
    whileInView: { ...state.whileInView },
    transition: { duration: DURATION_S, delay, ease: EASE_OUT_EXPO },
  };
}

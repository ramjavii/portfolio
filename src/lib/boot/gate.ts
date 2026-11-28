import type { GateInput } from "./types";

// The boot plays on every page load. Reduced-motion users skip it entirely.
export function shouldPlayBoot({ reducedMotion }: GateInput): boolean {
  return !reducedMotion;
}

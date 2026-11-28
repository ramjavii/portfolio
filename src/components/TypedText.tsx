"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useInView } from "motion/react";
import { getMsPerChar } from "@/lib/reveal/typewriter";

export type TypedTextProps = {
  text: string;
  /** Start typing as soon as mounted instead of waiting for the element to scroll into view. */
  immediate?: boolean;
  /** Wait this long before the first character appears. */
  delayMs?: number;
  /** Preferred per-character delay; long text is sped up automatically. */
  msPerChar?: number;
  /** When false, no typing starts until it becomes true (e.g. after the intro lifts). */
  enabled?: boolean;
  className?: string;
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeNothing = () => () => {};
const SERVER_SNAPSHOT_REDUCED = false;

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function useTypedCount(total: number, active: boolean, msPerChar: number, delayMs: number): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active || total === 0) return;
    let typed = 0;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        typed += 1;
        setCount(typed);
        if (typed >= total && interval !== undefined) clearInterval(interval);
      }, msPerChar);
    }, delayMs);

    return () => {
      clearTimeout(start);
      if (interval !== undefined) clearInterval(interval);
    };
  }, [active, total, msPerChar, delayMs]);

  return count;
}

export function TypedText({
  text,
  immediate = false,
  delayMs = 0,
  msPerChar,
  enabled = true,
  className,
}: TypedTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduced = useSyncExternalStore(subscribeNothing, prefersReducedMotion, () => SERVER_SNAPSHOT_REDUCED);

  const chars = Array.from(text);
  const total = chars.length;
  const speed = getMsPerChar(total, msPerChar);
  const typed = useTypedCount(total, enabled && (immediate || inView) && !reduced, speed, delayMs);

  const shown = reduced ? total : typed;
  const isTyping = shown > 0 && shown < total;

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">
        {chars.slice(0, shown).join("")}
        {isTyping && <span className="cursor">&nbsp;</span>}
        <span className="invisible">{chars.slice(shown).join("")}</span>
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { OUROBOROS_FRAMES } from "./ouroborosFrames";

/** Slower than the source GIF (30 ms) so the snake reads as a calm loop. */
const FRAME_MS = 110;

export function Ouroboros() {
  const ref = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = 0;
    let raf = 0;
    let visible = true;
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
          });
    observer?.observe(el);

    const tick = (now: number) => {
      if (visible && now - last >= FRAME_MS) {
        last = now;
        frame = (frame + 1) % OUROBOROS_FRAMES.length;
        el.textContent = OUROBOROS_FRAMES[frame];
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, []);

  return (
    <pre ref={ref} className="ouroboros" aria-hidden="true" data-reveal-atomic>
      {OUROBOROS_FRAMES[0]}
    </pre>
  );
}

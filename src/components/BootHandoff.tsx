"use client";

import { useEffect, useRef, useState } from "react";
import {
  getHandoffFrame,
  type HandoffFrame,
  type HandoffModule,
} from "@/lib/boot/handoff";
import { FRAME_MS, SKIP_KEYS, defaultClock } from "./boot-shared";

export type BootHandoffProps = {
  onComplete: () => void;
  clock?: () => number;
  seed?: number;
};

function moduleLine(module: HandoffModule): { text: string; className: string } {
  if (module.status === "ok") {
    return { text: `[ ok ] ${module.name}`, className: "text-accent-dim" };
  }
  if (module.status === "loading") {
    return { text: `> mounting ${module.name}...`, className: "text-cyan" };
  }
  return { text: module.name, className: "text-muted" };
}

function chromaShadow(chromaPx: number): string {
  if (chromaPx === 0) return "none";
  return `${-chromaPx}px 0 rgba(255, 0, 85, 0.7), ${chromaPx}px 0 rgba(54, 228, 255, 0.7)`;
}

export function BootHandoff({ onComplete, clock = defaultClock, seed }: BootHandoffProps) {
  const [frame, setFrame] = useState<HandoffFrame>(() => getHandoffFrame(0, seed));
  const onCompleteRef = useRef(onComplete);
  const finishedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const start = clock();

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      clearInterval(timer);
      onCompleteRef.current();
    };

    const tick = () => {
      const next = getHandoffFrame(clock() - start, seed);
      setFrame(next);
      if (next.done) finish();
    };

    const onKey = (event: KeyboardEvent) => {
      if (SKIP_KEYS.has(event.key)) finish();
    };

    const timer = setInterval(tick, FRAME_MS);
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", finish);

    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", finish);
    };
  }, [clock, seed]);

  return (
    <section
      className="boot-overlay fixed inset-0 z-[60] flex flex-col justify-end overflow-hidden bg-bg p-6 font-mono text-sm text-accent sm:p-12"
      style={{ opacity: frame.overlayOpacity }}
    >
      <p role="status" aria-label="Loading portfolio" aria-live="off" className="sr-only">
        Loading portfolio
      </p>
      <div
        aria-hidden="true"
        className="space-y-1"
        style={{
          transform: `translateX(${frame.jitterPx.toFixed(2)}px)`,
          textShadow: chromaShadow(frame.chromaPx),
        }}
      >
        {frame.modules.map((module) => {
          const line = moduleLine(module);
          return (
            <p key={module.name} className={line.className}>
              {line.text}
            </p>
          );
        })}
        <p className="glow mt-6 text-3xl font-bold text-accent sm:text-5xl">{frame.title}</p>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 h-px bg-accent/70"
        style={{ top: `${frame.scanlineTopPct}%`, opacity: frame.glitch }}
      />
    </section>
  );
}

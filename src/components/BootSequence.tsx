"use client";

import { useEffect, useRef, useState } from "react";
import { BOOT_SCRIPT, getBootState } from "@/lib/boot/sequence";
import type { BootEntry, BootState, RenderedEntry, Tone } from "@/lib/boot/types";
import { FRAME_MS, SKIP_KEYS, defaultClock } from "./boot-shared";

export type BootOutcome = "finished" | "skipped";

export type BootSequenceProps = {
  entries?: BootEntry[];
  onComplete: (outcome: BootOutcome) => void;
  clock?: () => number;
};

const TONE_CLASS: Record<Tone, string> = {
  info: "text-muted",
  ok: "text-accent-dim",
  warn: "text-warn",
  accent: "glow font-bold text-accent",
};

function RenderedLine({ entry }: { entry: RenderedEntry }) {
  if (entry.kind === "type") {
    return (
      <p className="text-[#c9f7d8]">
        {entry.text}
        {entry.progress < 1 && <span className="cursor">&nbsp;</span>}
      </p>
    );
  }
  if (entry.kind === "progress") {
    return <p className="text-cyan">{entry.text}</p>;
  }
  return <p className={TONE_CLASS[entry.tone ?? "info"]}>{entry.text}</p>;
}

export function BootSequence({
  entries = BOOT_SCRIPT,
  onComplete,
  clock = defaultClock,
}: BootSequenceProps) {
  const [state, setState] = useState<BootState>(() => getBootState(entries, 0));
  const onCompleteRef = useRef(onComplete);
  const finishedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const start = clock();

    const finish = (outcome: BootOutcome) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      clearInterval(timer);
      onCompleteRef.current(outcome);
    };

    const tick = () => {
      const next = getBootState(entries, clock() - start);
      setState(next);
      if (next.done) finish("finished");
    };

    const onKey = (event: KeyboardEvent) => {
      if (SKIP_KEYS.has(event.key)) finish("skipped");
    };
    const onClick = () => finish("skipped");

    const timer = setInterval(tick, FRAME_MS);
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);

    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, [entries, clock]);

  return (
    <section
      aria-label="Terminal boot sequence"
      className="boot-overlay fixed inset-0 z-[60] flex flex-col justify-end bg-bg p-6 font-mono text-sm text-accent sm:p-12"
    >
      <p role="status" aria-label="Loading portfolio" aria-live="off" className="sr-only">
        Loading portfolio
      </p>
      <div aria-hidden="true" className="space-y-1 whitespace-pre-wrap">
        {state.rendered.map((entry, index) => (
          <RenderedLine key={index} entry={entry} />
        ))}
      </div>
      {!state.done && (
        <p className="mt-6 text-xs text-muted">press enter or click to skip</p>
      )}
    </section>
  );
}

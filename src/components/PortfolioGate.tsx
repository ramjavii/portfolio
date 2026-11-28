"use client";

import { useCallback, useState, useSyncExternalStore, type ReactNode } from "react";
import { BootSequence, type BootOutcome } from "./BootSequence";
import { BootHandoff } from "./BootHandoff";
import { shouldPlayBoot } from "@/lib/boot/gate";

// "terminal" plays the scripted boot; "handoff" glitches the overlay into the portfolio.
type Stage = "terminal" | "handoff";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// The boot decision is read from browser state, which the server cannot see.
// Server (and hydration) snapshot is "play", so server HTML matches the first client render.
const subscribeNothing = () => () => {};
const SERVER_SNAPSHOT_PLAYABLE = true;

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function isBootPlayable(): boolean {
  return shouldPlayBoot({ reducedMotion: prefersReducedMotion() });
}

export function PortfolioGate({ children }: { children: ReactNode }) {
  const playable = useSyncExternalStore(
    subscribeNothing,
    isBootPlayable,
    () => SERVER_SNAPSHOT_PLAYABLE,
  );
  const [stage, setStage] = useState<Stage>("terminal");
  const [finished, setFinished] = useState(false);
  const booting = playable && !finished;

  const finish = useCallback(() => {
    setFinished(true);
  }, []);

  // A natural finish hands off to the portfolio; a skip cuts straight through.
  const onTerminalDone = useCallback(
    (outcome: BootOutcome) => {
      if (outcome === "skipped") {
        finish();
        return;
      }
      setStage("handoff");
    },
    [finish],
  );

  return (
    <>
      {children}
      {booting && stage === "terminal" && <BootSequence onComplete={onTerminalDone} />}
      {booting && stage === "handoff" && <BootHandoff onComplete={finish} />}
      <noscript>
        <style>{".boot-overlay{display:none}"}</style>
      </noscript>
    </>
  );
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { Intro } from "./Intro";

// Default true so components rendered outside the gate (tests, stories) animate normally.
const IntroReadyContext = createContext(true);

export function useIntroReady(): boolean {
  return useContext(IntroReadyContext);
}

export function IntroGate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const onDone = useCallback(() => setReady(true), []);

  return (
    <IntroReadyContext.Provider value={ready}>
      <div className={ready ? "is-ready" : undefined} data-intro-ready={ready}>
        {children}
      </div>
      <Intro onDone={onDone} />
    </IntroReadyContext.Provider>
  );
}

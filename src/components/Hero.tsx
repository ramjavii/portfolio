"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { profile } from "@/data/portfolio";
import { TypedText } from "./TypedText";
import { useIntroReady } from "./IntroGate";

const script = [
  "whoami",
  "cat role.txt",
  "ls ./projects",
];

const output: Record<string, string[]> = {
  whoami: [profile.name, `${profile.headline} · ${profile.location}`],
  "cat role.txt": [
    "Information Engineering @ UPTP",
    "Security tooling · ML · full-stack web",
  ],
  "ls ./projects": ["nestsecure/  peSentinel/  churn-predictor/  JOMPT/  delta/"],
};

function useTypedScript(active: boolean) {
  const [done, setDone] = useState<number>(0);
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (!active || done >= script.length) return;
    const cmd = script[done];
    let i = 0;
    const interval = setInterval(() => {
      i += 1;
      setTyped(cmd.slice(0, i));
      if (i >= cmd.length) {
        clearInterval(interval);
        setTimeout(() => {
          setDone((d) => d + 1);
          setTyped("");
        }, 450);
      }
    }, 55);
    return () => clearInterval(interval);
  }, [active, done]);

  return { done, typed };
}

export function Hero() {
  const ready = useIntroReady();
  const { done, typed } = useTypedScript(ready);

  return (
    <section
      id="top"
      className="grid-bg hero-crt relative flex min-h-dvh items-center overflow-hidden px-5 pt-24"
    >
      <div className="scan-bar" aria-hidden />
      <div className="mx-auto w-full max-w-6xl">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: ready ? 1 : 0 }}
          transition={{ duration: 0.6 }}
          className="mb-4 text-sm text-accent-dim"
        >
          {"> initialising portfolio... [ok]"}
        </motion.p>

        <h1 className="flicker glow text-4xl font-bold leading-tight text-accent sm:text-6xl">
          <TypedText
            text={profile.name}
            immediate
            enabled={ready}
            msPerChar={70}
          />
        </h1>

        <p className="mt-3 text-lg text-cyan sm:text-xl">
          <TypedText
            text={profile.headline}
            immediate
            enabled={ready}
            delayMs={900}
          />
        </p>

        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={ready ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }}
          transition={{ delay: 0.8, duration: 0.7 }}
          className="glow-box mt-10 max-w-2xl rounded-md border border-line bg-panel/80 p-5 text-sm leading-7 text-[#c9f7d8]"
        >
          {script.slice(0, done).map((cmd) => (
            <div key={cmd}>
              <p>
                <span className="text-accent">visitor@ramjavii</span>
                <span className="text-muted">:~$ </span>
                {cmd}
              </p>
              {output[cmd].map((line) => (
                <p key={line} className="text-muted">
                  {line}
                </p>
              ))}
            </div>
          ))}

          <p>
            <span className="text-accent">visitor@ramjavii</span>
            <span className="text-muted">:~$ </span>
            {done < script.length ? typed : null}
            <span className="cursor">&nbsp;</span>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: ready ? 1 : 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="mt-8 flex flex-wrap gap-3 text-sm"
        >
          <a
            href="#projects"
            className="rounded bg-accent px-5 py-2.5 font-semibold text-bg transition hover:shadow-[0_0_24px_var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            ./view-projects
          </a>
          <a
            href="/FabianRamosCV.pdf"
            download
            className="rounded border border-accent-dim px-5 py-2.5 text-accent transition hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            ./download-cv
          </a>
        </motion.div>
      </div>

      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ delay: 1.6 }}
        className="float absolute bottom-8 left-1/2 -translate-x-1/2 text-xs text-muted"
      >
        scroll ↓
      </motion.div>
    </section>
  );
}

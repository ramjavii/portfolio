"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { profile } from "@/data/portfolio";
import { TypedText } from "./TypedText";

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
  const { done, typed } = useTypedScript(true);

  return (
    <section
      id="top"
      className="grid-bg hero-crt relative flex min-h-dvh items-center overflow-hidden px-5 pt-24"
    >
      <div className="scan-bar" aria-hidden />
      <div className="mx-auto w-full max-w-6xl">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="boot-line mb-4 text-sm"
        >
          {"> initialising portfolio... [ok]"}
        </motion.p>

        <h1 className="hero-title flicker glow text-4xl font-bold leading-tight text-accent sm:text-6xl">
          <TypedText
            text={profile.name}
            immediate
            msPerChar={70}
          />
        </h1>

        <p className="hero-headline mt-3 text-lg sm:text-xl">
          <TypedText
            text={profile.headline}
            immediate
            delayMs={900}
          />
        </p>

        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8, duration: 0.7 }}
          className="terminal-window mt-10 max-w-2xl p-5 text-sm leading-7 text-[#c9f7d8]"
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
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="mt-8 flex flex-wrap gap-3 text-sm"
        >
          <a href="#projects" className="brass-button px-5 py-2.5">
            ./view-projects
          </a>
          <a
            href="/FabianRamosCV.pdf"
            download
            className="brass-button brass-button-ghost border px-5 py-2.5"
          >
            ./download-cv
          </a>
        </motion.div>
      </div>

      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        className="scroll-cue float absolute bottom-8 left-1/2 -translate-x-1/2 text-xs"
      >
        scroll ↓
      </motion.div>
    </section>
  );
}

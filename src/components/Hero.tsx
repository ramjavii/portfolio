"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { profile, projects } from "@/data/portfolio";
import { TypedText } from "./TypedText";
import { useIntroReady } from "./IntroGate";

const command = "ls -l ./projects";

function useTypedCommand(active: boolean) {
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (!active) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let i = reduced ? command.length - 1 : 0;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        i += 1;
        setTyped(i);
        if (i >= command.length && interval) clearInterval(interval);
      }, 55);
    }, reduced ? 0 : 1500);
    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
    };
  }, [active]);

  return { shown: command.slice(0, typed), done: typed >= command.length };
}

export function Hero() {
  const ready = useIntroReady();
  const { shown, done } = useTypedCommand(ready);

  return (
    <section id="top" className="hero-crt relative px-6 pb-16 pt-14 sm:px-12 sm:pt-20">
      <div className="mx-auto w-full max-w-5xl">
        <h1 className="hero-title glow">
          <TypedText text={profile.name} immediate enabled={ready} msPerChar={60} />
        </h1>

        <p className="hero-headline mt-5">
          {profile.headline}, studying Information Engineering in {profile.location}.
        </p>

        <div className="terminal-window mt-10 max-w-3xl">
          <p className="terminal-line">
            <span className="prompt">visitor@ramjavii:~$</span> {shown}
            {!done && <span className="cursor">&nbsp;</span>}
          </p>
          {done && (
            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="mt-2"
            >
              {projects.map((p) => (
                <li key={p.slug}>
                  <a href={`#${p.slug}`} className="terminal-entry">
                    <span className="terminal-status">
                      {p.status === "Shipped" ? "shipped" : "in progress"}
                    </span>
                    <span className="terminal-name">{p.slug}/</span>
                    <span className="terminal-desc">{p.tagline}</span>
                  </a>
                </li>
              ))}
            </motion.ul>
          )}
          {done && (
            <p className="terminal-line mt-2">
              <span className="prompt">visitor@ramjavii:~$</span>{" "}
              <span className="cursor">&nbsp;</span>
            </p>
          )}
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <a href="#projects" className="brass-button">
            View projects
          </a>
          <a href={profile.cvFile} download className="brass-button brass-button-ghost">
            Download CV
          </a>
        </div>
      </div>
    </section>
  );
}

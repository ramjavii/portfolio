"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { profile } from "@/data/portfolio";

const links = [
  { href: "#about", label: "about" },
  { href: "#projects", label: "projects" },
  { href: "#experience", label: "experience" },
  { href: "#skills", label: "skills" },
  { href: "#contact", label: "contact" },
];

export function Nav() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="control-bar fixed inset-x-0 top-0 z-40">
      <motion.div className="control-progress" style={{ scaleX: progress }} />
      <nav aria-label="Primary" className="control-nav">
        <a href="#top" className="control-brand">
          ~/ramjavii
        </a>
        <button
          type="button"
          className="control-menu md:hidden"
          aria-expanded={open}
          aria-controls="primary-links"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "close" : "menu"}
        </button>
        <ul id="primary-links" className={`control-links${open ? " is-open" : ""}`}>
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <a href={profile.cvFile} download className="control-cv">
              cv.pdf
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}

"use client";

import { motion, useScroll, useSpring } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";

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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled ? "border-b border-line bg-bg/85 backdrop-blur" : "bg-transparent"
      }`}
    >
      <motion.div
        className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-accent shadow-[0_0_10px_var(--color-accent)]"
        style={{ scaleX: progress }}
      />
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 text-sm"
      >
        <Link href="#top" className="text-accent glow">
          ~/ramjavii
        </Link>
        <ul className="hidden gap-6 text-muted md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="transition-colors hover:text-accent focus-visible:text-accent"
              >
                <span className="text-accent-dim">./</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="/FabianRamosCV.pdf"
          download
          className="rounded border border-accent-dim px-3 py-1.5 text-accent transition hover:bg-accent hover:text-bg focus-visible:bg-accent focus-visible:text-bg"
        >
          cv.pdf
        </a>
      </nav>
    </header>
  );
}

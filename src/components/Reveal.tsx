"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import { getRevealMotion, type RevealVariant } from "@/lib/reveal/variants";
import { TypedText } from "./TypedText";
import { useIntroReady } from "./IntroGate";

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  variant?: RevealVariant;
};

type RevealLiProps = HTMLMotionProps<"li"> & {
  delay?: number;
  variant?: RevealVariant;
};

export function Reveal({ delay = 0, variant = "scale", children, ...rest }: RevealProps) {
  const motionProps = getRevealMotion(variant, delay);
  const ready = useIntroReady();
  return (
    <motion.div
      data-reveal={variant}
      initial={motionProps.initial}
      whileInView={ready ? motionProps.whileInView : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={motionProps.transition}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function RevealLi({ delay = 0, variant = "slide-left", children, ...rest }: RevealLiProps) {
  const motionProps = getRevealMotion(variant, delay);
  const ready = useIntroReady();
  return (
    <motion.li
      data-reveal={variant}
      initial={motionProps.initial}
      whileInView={ready ? motionProps.whileInView : undefined}
      viewport={{ once: true, margin: "-60px" }}
      transition={motionProps.transition}
      {...rest}
    >
      {children}
    </motion.li>
  );
}

export function SectionTitle({ index, title }: { index: string; title: string }) {
  return (
    <Reveal variant="clip" className="mb-10 flex items-baseline gap-3">
      <span className="text-accent-dim">
        <TypedText text={`[${index}]`} />
      </span>
      <h2 className="glow text-2xl font-semibold text-accent sm:text-3xl">
        <TypedText text={title} />
      </h2>
      <span className="ml-2 hidden h-px flex-1 bg-gradient-to-r from-accent-dim/60 to-transparent sm:block" />
    </Reveal>
  );
}

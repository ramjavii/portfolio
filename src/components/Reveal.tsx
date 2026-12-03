"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import { getRevealMotion, type RevealVariant } from "@/lib/reveal/variants";
import { TypedText } from "./TypedText";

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
  return (
    <motion.div
      data-reveal={variant}
      initial={motionProps.initial}
      whileInView={motionProps.whileInView}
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
  return (
    <motion.li
      data-reveal={variant}
      initial={motionProps.initial}
      whileInView={motionProps.whileInView}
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
    <Reveal variant="clip" className="mb-10 flex items-center gap-4">
      <div className="brass-plate">
        <span className="plate-index">
          <TypedText text={`[${index}]`} />
        </span>
        <h2 className="plate-title text-2xl font-semibold sm:text-3xl">
          <TypedText text={title} />
        </h2>
      </div>
      <span className="plate-line hidden sm:block" />
    </Reveal>
  );
}

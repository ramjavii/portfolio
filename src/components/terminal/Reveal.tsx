"use client";

import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from "react";

export type TerminalControls = {
  /** True when the current animation should jump to its end (user skipped, or reduced motion). */
  shouldSkip: () => boolean;
  /** Keep the newest output in view, like a terminal does. */
  follow: () => void;
};

export const TerminalContext = createContext<TerminalControls>({
  shouldSkip: () => true,
  follow: () => {},
});

export const useTerminal = () => useContext(TerminalContext);

type Item =
  | { kind: "text"; node: Text; full: string }
  | { kind: "block"; el: HTMLElement | SVGElement };

/** Cost of revealing a block element, in characters, so frames and images take a beat. */
const BLOCK_COST = 10;

function collect(root: Node, items: Item[]) {
  for (const child of Array.from(root.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      const full = child.nodeValue ?? "";
      if (full.trim() !== "") items.push({ kind: "text", node: child as Text, full });
      continue;
    }
    if (!(child instanceof HTMLElement || child instanceof SVGElement)) continue;
    const atomic =
      child.tagName === "IMG" || child.tagName.toLowerCase() === "svg" || child.hasAttribute("data-reveal-atomic");
    if (atomic || child.hasAttribute("data-reveal-block")) items.push({ kind: "block", el: child });
    if (!atomic) collect(child, items);
  }
}

function show(item: Item) {
  if (item.kind === "text") item.node.nodeValue = item.full;
  else {
    item.el.style.visibility = "";
    item.el.classList.add("is-revealed");
  }
}

export type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Target duration for the whole block in seconds; long output streams faster. */
  seconds?: number;
  /** Lowest speed in characters per second. */
  minCps?: number;
  onDone?: () => void;
};

/**
 * Prints its children like terminal output: every text node is typed out in document order,
 * and elements marked data-reveal-block (windows, images, ASCII art) appear when reached.
 */
export function Reveal({ children, className, seconds = 2, minCps = 240, onDone }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { shouldSkip, follow } = useTerminal();
  const onDoneRef = useRef(onDone);
  const doneRef = useRef(false);

  useLayoutEffect(() => {
    onDoneRef.current = onDone;
  });

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || doneRef.current) return;

    const items: Item[] = [];
    collect(root, items);

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      follow();
      onDoneRef.current?.();
    };

    if (shouldSkip()) {
      const id = window.setTimeout(finish, 0);
      return () => window.clearTimeout(id);
    }

    for (const item of items) {
      if (item.kind === "text") item.node.nodeValue = "";
      else item.el.style.visibility = "hidden";
    }

    const total = items.reduce((n, it) => n + (it.kind === "text" ? it.full.length : BLOCK_COST), 0);
    const cps = Math.max(minCps, total / seconds);
    let index = 0;
    let pos = 0;
    let last = performance.now();
    let raf = 0;

    const step = (now: number) => {
      if (shouldSkip()) {
        for (let i = index; i < items.length; i++) show(items[i]);
        index = items.length;
      } else {
        let budget = Math.max(1, ((now - last) / 1000) * cps);
        while (budget > 0 && index < items.length) {
          const item = items[index];
          if (item.kind === "block") {
            show(item);
            index += 1;
            budget -= BLOCK_COST;
            continue;
          }
          const take = Math.min(item.full.length - pos, Math.ceil(budget));
          pos += take;
          budget -= take;
          item.node.nodeValue = item.full.slice(0, pos);
          if (pos >= item.full.length) {
            index += 1;
            pos = 0;
          }
        }
      }
      last = now;
      follow();
      if (index >= items.length) finish();
      else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      if (!doneRef.current) items.forEach(show);
    };
    // Runs once per mounted output block; the content is fixed once printed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

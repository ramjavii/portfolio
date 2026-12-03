"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { profile } from "@/data/portfolio";
import { useIntroReady } from "../IntroGate";
import {
  commandFor,
  ENTRIES,
  FOLDER_KEYS,
  interpret,
  type CommandResult,
  type DirEntry,
  type FolderKey,
  type ViewKey,
} from "./commands";
import { Reveal, TerminalContext } from "./Reveal";
import { ContactView, ExpView, Help, LsGrid, Neofetch, ProjectsView, SkillsView, UserView } from "./views";

type Entry =
  | { id: number; kind: "cmd"; text: string; typing: boolean }
  | { id: number; kind: "view"; view: ViewKey }
  | { id: number; kind: "text"; lines: string[]; tone?: "error" | "boot"; link?: { href: string; label: string } };

type Printable = Exclude<Entry, { kind: "cmd" }> extends infer E ? (E extends Entry ? Omit<E, "id"> : never) : never;

type Stage = "off" | "boot" | "home" | "listed";

const BOOT_LINES = [
  "RAMJAVI-OS 2.6 (tty1)",
  "memory check ............ 640K ok",
  "mounting /home/visitor .. ok",
  "phosphor calibration .... ok",
  "",
  "login: visitor",
];

function prefersReducedMotion() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Displacement map for a gentle barrel distortion: the picture bows outward towards the
 * edges like the glass of a tube. Red and green carry x and y offsets around 0.5.
 */
const BARREL_K = 0.022;
const BARREL_SCALE = 0.05;

function barrelMap(size = 256): string {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = ((x + 0.5) / size) * 2 - 1;
      const ny = ((y + 0.5) / size) * 2 - 1;
      const r2 = nx * nx + ny * ny;
      const i = (y * size + x) * 4;
      img.data[i] = Math.round((0.5 + (nx * BARREL_K * r2) / 2 / BARREL_SCALE) * 255);
      img.data[i + 1] = Math.round((0.5 + (ny * BARREL_K * r2) / 2 / BARREL_SCALE) * 255);
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

function supportsCurvature() {
  const ua = navigator.userAgent;
  // Safari renders SVG displacement filters on HTML poorly; it keeps the flat glass.
  return !(/safari/i.test(ua) && !/chrome|chromium|android|crios|fxios/i.test(ua));
}

function Ps1() {
  return (
    <span className="ps1">
      visitor@ramjavi<span className="ps1-path">:~$</span>
    </span>
  );
}

export function Terminal() {
  const ready = useIntroReady();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(true);
  const [stage, setStage] = useState<Stage>("off");
  const [clearing, setClearing] = useState(false);
  const [input, setInput] = useState("");
  const [curveMap, setCurveMap] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const idRef = useRef(0);
  const anchorRef = useRef(0);
  const resolvers = useRef(new Map<number, () => void>());
  const queue = useRef<Promise<void>>(Promise.resolve());
  const pending = useRef(0);
  const seqCounter = useRef(0);
  const currentSeq = useRef(0);
  const skipUntil = useRef(0);
  const reduced = useRef(false);
  const userScrolled = useRef(false);
  const stageRef = useRef<Stage>("off");
  const history = useRef<string[]>([]);
  const historyIndex = useRef(-1);

  const goStage = useCallback((s: Stage) => {
    stageRef.current = s;
    setStage(s);
  }, []);

  const shouldSkip = useCallback(() => reduced.current || currentSeq.current <= skipUntil.current, []);

  const follow = useCallback(() => {
    const sc = scrollRef.current;
    if (!sc || userScrolled.current) return;
    const max = sc.scrollHeight - sc.clientHeight;
    const anchor = sc.querySelector<HTMLElement>(`[data-entry="${anchorRef.current}"]`);
    const limit = anchor
      ? anchor.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 12
      : max;
    const target = Math.min(max, limit);
    if (target > sc.scrollTop + 1) sc.scrollTop = target;
  }, []);

  const controls = useMemo(() => ({ shouldSkip, follow }), [shouldSkip, follow]);

  /* ---------- primitive steps ---------- */

  const sleep = useCallback(
    (ms: number) => (shouldSkip() ? Promise.resolve() : new Promise<void>((r) => window.setTimeout(r, ms))),
    [shouldSkip],
  );

  const push = useCallback((entry: Entry) => setEntries((list) => [...list, entry]), []);

  const typeCommand = useCallback(
    async (text: string) => {
      const id = ++idRef.current;
      anchorRef.current = id;
      userScrolled.current = false;
      push({ id, kind: "cmd", text: "", typing: true });
      const set = (value: string, typing: boolean) =>
        setEntries((list) => list.map((e) => (e.id === id && e.kind === "cmd" ? { ...e, text: value, typing } : e)));
      await sleep(260);
      for (let i = 1; i <= text.length; i++) {
        if (shouldSkip()) break;
        set(text.slice(0, i), true);
        await sleep(45 + Math.random() * 70);
      }
      set(text, false);
      await sleep(140);
    },
    [push, shouldSkip, sleep],
  );

  const echoCommand = useCallback(
    (text: string) => {
      const id = ++idRef.current;
      anchorRef.current = id;
      userScrolled.current = false;
      push({ id, kind: "cmd", text, typing: false });
    },
    [push],
  );

  const print = useCallback(
    (entry: Printable) =>
      new Promise<void>((resolve) => {
        const id = ++idRef.current;
        resolvers.current.set(id, resolve);
        push({ ...entry, id } as Entry);
      }),
    [push],
  );

  const clearScreen = useCallback(async () => {
    setClearing(true);
    await sleep(320);
    setEntries([]);
    setClearing(false);
    resolvers.current.forEach((resolve) => resolve());
    resolvers.current.clear();
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [sleep]);

  const schedule = useCallback((steps: () => Promise<void>) => {
    const seq = ++seqCounter.current;
    pending.current += 1;
    setBusy(true);
    queue.current = queue.current
      .then(async () => {
        currentSeq.current = seq;
        await steps();
      })
      .catch((error) => console.error(error))
      .finally(() => {
        pending.current -= 1;
        if (pending.current === 0) setBusy(false);
      });
  }, []);

  const skip = useCallback(() => {
    skipUntil.current = seqCounter.current;
  }, []);

  /* ---------- running commands ---------- */

  const runResults = useCallback(
    async (results: CommandResult[]) => {
      for (const r of results) {
        if (r.type === "clear") await clearScreen();
        else if (r.type === "view") {
          await print({ kind: "view", view: r.view });
          if (r.view === "ls" && stageRef.current === "home") goStage("listed");
        } else if (r.type === "open") {
          await print({
            kind: "text",
            lines: [`opening ${r.name} in a new tab...`],
            link: { href: r.href, label: `download ${r.name}` },
          });
        } else await print({ kind: "text", lines: r.lines, tone: r.error ? "error" : undefined });
      }
    },
    [clearScreen, goStage, print],
  );

  const openCv = useCallback(() => {
    // Open straight from the click so pop-up blockers allow it; the typing plays alongside.
    window.open(profile.cvFile, "_blank", "noopener");
  }, []);

  const openEntry = useCallback(
    (entry: DirEntry) => {
      skip();
      if (entry.key === "cv") {
        openCv();
        schedule(async () => {
          await typeCommand(entry.command);
          await runResults(interpret(entry.command));
        });
        return;
      }
      if (stageRef.current === "home") goStage("listed");
      schedule(async () => {
        await typeCommand("clear");
        await clearScreen();
        await typeCommand(entry.command);
        await runResults(interpret(entry.command));
      });
    },
    [clearScreen, goStage, openCv, runResults, schedule, skip, typeCommand],
  );

  const goHome = useCallback(() => {
    skip();
    if (stageRef.current === "home") goStage("listed");
    schedule(async () => {
      await typeCommand("clear");
      await clearScreen();
      await typeCommand("ls");
      await runResults(interpret("ls"));
    });
  }, [clearScreen, goStage, runResults, schedule, skip, typeCommand]);

  const listHome = useCallback(() => {
    if (stageRef.current !== "home") return;
    goStage("listed");
    schedule(async () => {
      await typeCommand("ls");
      await runResults(interpret("ls"));
    });
  }, [goStage, runResults, schedule, typeCommand]);

  const submit = useCallback(() => {
    const value = input;
    setInput("");
    historyIndex.current = -1;
    if (value.trim()) history.current.unshift(value);
    const results = interpret(value);
    if (results.some((r) => r.type === "open")) openCv();
    schedule(async () => {
      echoCommand(value);
      await runResults(results);
    });
  }, [echoCommand, input, openCv, runResults, schedule]);

  useEffect(() => {
    if (!supportsCurvature() || prefersReducedMotion()) return;
    const raf = requestAnimationFrame(() => setCurveMap(barrelMap()));
    return () => cancelAnimationFrame(raf);
  }, []);

  /* ---------- boot ---------- */

  const booted = useRef(false);
  useEffect(() => {
    if (!ready || booted.current) return;
    booted.current = true;
    reduced.current = prefersReducedMotion();
    goStage("boot");
    const hash = window.location.hash.replace("#", "") as FolderKey;
    const deepLink = FOLDER_KEYS.includes(hash) ? hash : null;

    schedule(async () => {
      await sleep(700);
      await print({ kind: "text", lines: BOOT_LINES, tone: "boot" });
      await sleep(450);
      await clearScreen();
      await typeCommand("neofetch");
      await print({ kind: "view", view: "neofetch" });
      if (deepLink) {
        goStage("listed");
        await typeCommand("clear");
        await clearScreen();
        await typeCommand(commandFor(deepLink));
        await runResults(interpret(commandFor(deepLink)));
      } else {
        goStage("home");
      }
    });
  }, [clearScreen, goStage, print, ready, runResults, schedule, sleep, typeCommand]);

  /* ---------- input: keys, wheel, touch ---------- */

  useEffect(() => {
    if (!busy) inputRef.current?.focus({ preventScroll: true });
  }, [busy]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!booted.current) return;
      if (busy && (event.key === "Escape" || event.key === "Enter")) {
        skip();
        return;
      }
      const target = event.target as HTMLElement | null;
      const inInput = target === inputRef.current;
      if (
        stageRef.current === "home" &&
        !input &&
        ["ArrowDown", "PageDown", " "].includes(event.key) &&
        (inInput || target === document.body)
      ) {
        event.preventDefault();
        listHome();
        return;
      }
      if (!inInput && !busy && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        inputRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, input, listHome, skip]);

  useEffect(() => {
    const sc = scrollRef.current;
    if (!sc) return;
    let touchY = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY < 0) userScrolled.current = true;
      if (event.deltaY > 0) listHome();
    };
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const dy = (event.touches[0]?.clientY ?? 0) - touchY;
      if (dy > 12) userScrolled.current = true;
      if (dy < -24) listHome();
    };
    sc.addEventListener("wheel", onWheel, { passive: true });
    sc.addEventListener("touchstart", onTouchStart, { passive: true });
    sc.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      sc.removeEventListener("wheel", onWheel);
      sc.removeEventListener("touchstart", onTouchStart);
      sc.removeEventListener("touchmove", onTouchMove);
    };
  }, [listHome]);

  useLayoutEffect(() => {
    follow();
  }, [entries, busy, follow]);

  const onInputKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (!busy) submit();
    } else if (event.key === "ArrowUp" && history.current.length) {
      event.preventDefault();
      historyIndex.current = Math.min(history.current.length - 1, historyIndex.current + 1);
      setInput(history.current[historyIndex.current]);
    } else if (event.key === "ArrowDown" && historyIndex.current >= 0) {
      event.preventDefault();
      historyIndex.current -= 1;
      setInput(historyIndex.current >= 0 ? history.current[historyIndex.current] : "");
    }
  };

  /* ---------- render ---------- */

  const renderView = (view: ViewKey): ReactNode => {
    switch (view) {
      case "neofetch":
        return <Neofetch />;
      case "ls":
        return <LsGrid onOpen={openEntry} />;
      case "help":
        return <Help />;
      case "user":
        return <UserView />;
      case "projects":
        return <ProjectsView />;
      case "exp":
        return <ExpView />;
      case "skills":
        return <SkillsView />;
      case "contact":
        return <ContactView />;
    }
  };

  const done = (id: number) => () => {
    resolvers.current.get(id)?.();
    resolvers.current.delete(id);
  };

  return (
    <TerminalContext.Provider value={controls}>
      {curveMap && (
        <svg width="0" height="0" className="sr-only" aria-hidden="true">
          <filter
            id="crt-barrel"
            x="0"
            y="0"
            width="1"
            height="1"
            primitiveUnits="objectBoundingBox"
            colorInterpolationFilters="sRGB"
          >
            <feImage href={curveMap} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={BARREL_SCALE} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      <div className={`crt${stage !== "off" ? " is-on" : ""}${curveMap ? " is-curved" : ""}`}>
        <div className="crt-inner">
          <header className="crt-header" aria-hidden="true">
            <span>RAMJAVI-OS 2.6</span>
            <span className="crt-header-mid">ACCESS LEVEL: VISITOR / READ ONLY</span>
            <span>tty1</span>
          </header>

          <div
            ref={scrollRef}
            className="crt-scroll"
            onPointerDown={(event) => {
              if (busy && !(event.target as HTMLElement).closest("button,a")) skip();
            }}
          >
            <div className={`term${clearing ? " is-clearing" : ""}`} role="log" aria-live="off">
              {entries.map((entry) => {
                if (entry.kind === "cmd") {
                  return (
                    <p key={entry.id} className="term-line" data-entry={entry.id}>
                      <Ps1 /> <span className="term-cmd">{entry.text}</span>
                      {entry.typing && <span className="cursor" aria-hidden="true" />}
                    </p>
                  );
                }
                if (entry.kind === "text") {
                  return (
                    <Reveal
                      key={entry.id}
                      className={`term-out${entry.tone ? ` term-out--${entry.tone}` : ""}`}
                      seconds={entry.tone === "boot" ? 1.1 : 0.4}
                      minCps={entry.tone === "boot" ? 60 : 240}
                      onDone={done(entry.id)}
                    >
                      {entry.lines.map((line, i) => (
                        <p key={i}>{line || " "}</p>
                      ))}
                      {entry.link && (
                        <p>
                          <a href={entry.link.href} download className="key-link">
                            {entry.link.label}
                          </a>
                        </p>
                      )}
                    </Reveal>
                  );
                }
                return (
                  <Reveal
                    key={entry.id}
                    className={`term-out term-view term-view--${entry.view}`}
                    seconds={entry.view === "neofetch" ? 2.4 : entry.view === "ls" ? 0.9 : 2.2}
                    onDone={done(entry.id)}
                  >
                    {renderView(entry.view)}
                  </Reveal>
                );
              })}

              {!busy && stage !== "off" && (
                <p className="term-line term-live" onClick={() => inputRef.current?.focus()}>
                  <label htmlFor="term-input">
                    <Ps1 />
                  </label>{" "}
                  <span className="term-cmd">{input}</span>
                  <span className="cursor cursor--blink" aria-hidden="true" />
                  <input
                    ref={inputRef}
                    id="term-input"
                    className="term-input"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={onInputKey}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="go"
                    aria-label="Type a command, for example help"
                  />
                </p>
              )}
              {!busy && stage === "home" && (
                <button type="button" className="term-hint" onClick={listHome}>
                  scroll to list files, or type help
                </button>
              )}
            </div>
          </div>

          <nav className="keybar" aria-label="Folders">
            <button type="button" className="key" onClick={goHome} disabled={stage === "off"}>
              Home
            </button>
            {ENTRIES.map((entry) => (
              <button
                key={entry.key}
                type="button"
                className="key"
                onClick={() => openEntry(entry)}
                disabled={stage === "off"}
              >
                {entry.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="crt-glass" aria-hidden="true" />
      </div>
    </TerminalContext.Provider>
  );
}

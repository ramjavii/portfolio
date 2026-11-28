import type { BootEntry, BootState, ProgressEntry, RenderedEntry } from "./types";

const PROGRESS_BAR_WIDTH = 20;
const BYTE_UNITS = ["KB", "MB", "GB"] as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function totalDuration(entries: BootEntry[]): number {
  return entries.reduce((sum, entry) => sum + entry.durationMs, 0);
}

export function renderProgressBar(percent: number, width: number): string {
  if (width < 0) {
    throw new RangeError(`width must be non-negative, got ${width}`);
  }
  const safe = Number.isFinite(percent) ? clamp(percent, 0, 100) : 0;
  const filled = Math.round((safe / 100) * width);
  return `[${"#".repeat(filled)}${"-".repeat(width - filled)}]`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 0 || !Number.isFinite(bytes)) {
    throw new RangeError(`bytes must be a non-negative finite number, got ${bytes}`);
  }
  if (bytes < 1024) {
    return `${Math.floor(bytes)} B`;
  }
  let value = bytes;
  let unit = -1;
  while (value >= 1024 && unit < BYTE_UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(1)} ${BYTE_UNITS[unit]}`;
}

function renderProgress(entry: ProgressEntry, fraction: number): RenderedEntry {
  const percent = Math.floor(fraction * 100);
  const transferred = formatBytes(Math.floor(entry.totalBytes * fraction));
  const total = formatBytes(entry.totalBytes);
  const bar = renderProgressBar(percent, PROGRESS_BAR_WIDTH);
  return {
    kind: "progress",
    text: `${entry.label} ${bar} ${percent}% ${transferred}/${total}`,
    progress: fraction,
    percent,
  };
}

function renderEntry(entry: BootEntry, fraction: number): RenderedEntry {
  switch (entry.kind) {
    case "line":
      return { kind: "line", text: entry.text, tone: entry.tone, progress: 1 };
    case "type":
      return {
        kind: "type",
        text: entry.text.slice(0, Math.floor(fraction * entry.text.length)),
        progress: fraction,
      };
    case "progress":
      return renderProgress(entry, fraction);
  }
}

export function getBootState(entries: BootEntry[], elapsedMs: number): BootState {
  const elapsed = Math.max(0, elapsedMs);
  const rendered: RenderedEntry[] = [];
  let start = 0;

  for (const entry of entries) {
    if (elapsed < start) break;
    const local = elapsed - start;
    const fraction = entry.durationMs === 0 ? 1 : clamp(local / entry.durationMs, 0, 1);
    rendered.push(renderEntry(entry, fraction));
    start += entry.durationMs;
  }

  return { rendered, done: elapsed >= start };
}

export const BOOT_SCRIPT: BootEntry[] = [
  { kind: "type", text: "> ssh ramjavi@10.0.0.42", durationMs: 900 },
  { kind: "line", text: "[ ok ] connection established · AES-256-GCM", tone: "ok", durationMs: 350 },
  { kind: "type", text: "> sudo ./breach --target ramjavii.dev --quiet", durationMs: 1100 },
  { kind: "line", text: "[warn] firewall detected · rerouting via 3 proxies", tone: "warn", durationMs: 500 },
  { kind: "line", text: "[ ok ] firewall bypassed · root shell acquired", tone: "ok", durationMs: 400 },
  { kind: "type", text: "> wget https://ramjavii.dev/portfolio.tar.gz", durationMs: 1000 },
  {
    kind: "progress",
    label: "downloading portfolio.tar.gz",
    durationMs: 2600,
    totalBytes: 2_516_582,
  },
  { kind: "line", text: "[ ok ] sha256 verified · payload intact", tone: "ok", durationMs: 400 },
  { kind: "type", text: "> tar -xzf portfolio.tar.gz && ./render", durationMs: 900 },
  {
    kind: "line",
    text: "[ ok ] decrypting modules: about projects experience skills contact",
    tone: "ok",
    durationMs: 500,
  },
  { kind: "line", text: "[ ok ] access granted · welcome, visitor", tone: "accent", durationMs: 800 },
];

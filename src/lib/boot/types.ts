export type Tone = "info" | "ok" | "warn" | "accent";

export type LineEntry = {
  kind: "line";
  text: string;
  tone?: Tone;
  durationMs: number;
};

export type TypeEntry = {
  kind: "type";
  text: string;
  durationMs: number;
};

export type ProgressEntry = {
  kind: "progress";
  label: string;
  durationMs: number;
  totalBytes: number;
};

export type BootEntry = LineEntry | TypeEntry | ProgressEntry;

export type RenderedEntry = {
  kind: BootEntry["kind"];
  text: string;
  tone?: Tone;
  /** 0..1 completion of this entry. */
  progress: number;
  /** Present only for progress entries: 0..100 integer. */
  percent?: number;
};

export type BootState = {
  rendered: RenderedEntry[];
  done: boolean;
};

export type GateInput = {
  reducedMotion: boolean;
};

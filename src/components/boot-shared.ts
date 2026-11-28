export const FRAME_MS = 16;
export const SKIP_KEYS: ReadonlySet<string> = new Set(["Enter", " ", "Escape"]);
export const defaultClock = () => performance.now();

import { profile, projects } from "@/data/portfolio";

export type FolderKey = "user" | "projects" | "exp" | "skills" | "contact";
export type ViewKey = FolderKey | "neofetch" | "ls" | "help";

export type CommandResult =
  | { type: "view"; view: ViewKey }
  | { type: "clear" }
  | { type: "open"; href: string; name: string }
  | { type: "text"; lines: string[]; error?: boolean };

export type DirEntry = {
  key: FolderKey | "cv";
  label: string;
  kind: "folder" | "file";
  /** The command the terminal types when the icon is clicked. */
  command: string;
};

export const ENTRIES: DirEntry[] = [
  { key: "user", label: "user", kind: "folder", command: "cat user/about.txt" },
  { key: "projects", label: "projects", kind: "folder", command: "cat projects/*.md" },
  { key: "exp", label: "exp", kind: "folder", command: "cat exp/*.log" },
  { key: "skills", label: "skills", kind: "folder", command: "tree skills/" },
  { key: "contact", label: "contact", kind: "folder", command: "cat contact/links.txt" },
  { key: "cv", label: "cv.pdf", kind: "file", command: "open cv.pdf" },
];

export const FOLDER_KEYS: FolderKey[] = ["user", "projects", "exp", "skills", "contact"];

export function commandFor(key: FolderKey | "cv"): string {
  return ENTRIES.find((e) => e.key === key)!.command;
}

const ALIASES: Record<string, FolderKey | "cv"> = {
  user: "user",
  about: "user",
  "about.txt": "user",
  me: "user",
  projects: "projects",
  project: "projects",
  exp: "exp",
  experience: "exp",
  education: "exp",
  work: "exp",
  skills: "skills",
  skill: "skills",
  stack: "skills",
  contact: "contact",
  contacts: "contact",
  "cv.pdf": "cv",
  cv: "cv",
  resume: "cv",
  "resume.pdf": "cv",
};

/** Resolve a path such as "~/projects/", "./exp/work.log" or "cv.pdf" to a folder or the CV. */
export function resolvePath(raw: string): FolderKey | "cv" | "home" | null {
  let path = raw.trim().toLowerCase();
  if (path === "" || path === "~" || path === "." || path === "/" || path === ".." || path === "~/") return "home";
  path = path.replace(/^(\/home\/visitor\/|~\/|\.\/|\/)/, "");
  const first = path.split("/")[0].replace(/\*.*$/, "");
  return ALIASES[first] ?? ALIASES[path] ?? null;
}

const HOME_RESULT: CommandResult = { type: "view", view: "ls" };

function cv(): CommandResult {
  return { type: "open", href: profile.cvFile, name: "cv.pdf" };
}

function target(arg: string, cmd: string): CommandResult {
  const r = resolvePath(arg);
  if (r === "home") return HOME_RESULT;
  if (r === "cv") return cv();
  if (r) return { type: "view", view: r };
  return { type: "text", error: true, lines: [`${cmd}: ${arg}: No such file or directory`] };
}

function single(raw: string): CommandResult[] {
  const input = raw.trim();
  if (!input) return [];
  const [cmd, ...rest] = input.split(/\s+/);
  const name = cmd.toLowerCase();
  const arg = rest.join(" ");

  switch (name) {
    case "help":
    case "?":
    case "man":
      return [{ type: "view", view: "help" }];
    case "clear":
    case "cls":
      return [{ type: "clear" }];
    case "ls":
    case "dir":
    case "ll": {
      const path = rest.filter((a) => !a.startsWith("-")).join(" ");
      const r = resolvePath(path);
      if (r === "home") return [HOME_RESULT];
      if (r === "projects") {
        return [{ type: "text", lines: projects.map((p) => `${p.slug}.md`) }];
      }
      if (r === "cv") return [{ type: "text", lines: ["cv.pdf"] }];
      if (r) return [{ type: "view", view: r }];
      return [{ type: "text", error: true, lines: [`ls: cannot access '${path}': No such file or directory`] }];
    }
    case "cd":
    case "cat":
    case "less":
    case "more":
    case "tree":
    case "open":
    case "xdg-open":
    case "vim":
    case "nano":
      return [target(arg, name)];
    case "neofetch":
    case "fastfetch":
    case "screenfetch":
      return [{ type: "view", view: "neofetch" }];
    case "whoami":
      return [{ type: "text", lines: ["visitor"] }];
    case "pwd":
      return [{ type: "text", lines: ["/home/visitor"] }];
    case "echo":
      return [{ type: "text", lines: [arg] }];
    case "date":
      return [{ type: "text", lines: [new Date().toString()] }];
    case "sudo":
      return [{ type: "text", error: true, lines: ["visitor is not in the sudoers file. This incident will be reported."] }];
    case "rm":
      return [{ type: "text", error: true, lines: ["rm: permission denied. Visitors can look but not touch."] }];
    case "exit":
    case "logout":
      return [{ type: "text", lines: ["This terminal is the whole site, so there is nowhere to log out to. Try ls."] }];
    default: {
      const r = resolvePath(input);
      if (r === "home") return [HOME_RESULT];
      if (r === "cv") return [cv()];
      if (r) return [{ type: "view", view: r }];
      return [
        { type: "text", error: true, lines: [`${cmd}: command not found. Type help to see what works here.`] },
      ];
    }
  }
}

/** Turn a line typed at the prompt into the steps the terminal should run. Supports `a && b` and `a; b`. */
export function interpret(raw: string): CommandResult[] {
  return raw
    .split(/&&|;/)
    .flatMap((part) => single(part));
}

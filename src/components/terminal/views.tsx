import type { ReactNode } from "react";
import {
  achievements,
  capstone,
  certifications,
  education,
  experience,
  profile,
  projects,
  skills,
  volunteering,
  type TimelineItem,
} from "@/data/portfolio";
import { ENTRIES, type DirEntry } from "./commands";
import { Ouroboros } from "./Ouroboros";

/** Screenshots with a white background are inverted so they glow like the rest of the screen. */
const LIGHT_IMAGES = new Set(["/images/avatar.jpg", "/images/churn-pca-scatter.webp", "/images/nestsecure-architecture.webp"]);

function phosphorClass(src: string) {
  return `phosphor-img${LIGHT_IMAGES.has(src) ? " phosphor-img--invert" : ""}`;
}

/* ---------- old-OS window ---------- */

export function Window({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="win" data-reveal-block>
      <header className="win-bar">
        <span className="win-box" aria-hidden="true" />
        <h2 className="win-title">{title}</h2>
        <span className="win-rule" aria-hidden="true" />
        {aside && <span className="win-aside">{aside}</span>}
        <span className="win-box win-box--close" aria-hidden="true" />
      </header>
      <div className="win-body">{children}</div>
    </section>
  );
}

/* ---------- name in dot-matrix, drawn with the same @ texture as the ouroboros ---------- */

const GLYPHS: Record<string, string[]> = {
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  N: ["10001", "11001", "11001", "10101", "10011", "10011", "10001"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
};

function dotMatrix(word: string): string {
  return Array.from({ length: 7 }, (_, row) =>
    word
      .split("")
      .map((ch) =>
        GLYPHS[ch][row]
          .split("")
          .map((bit) => (bit === "1" ? "@@" : "  "))
          .join(""),
      )
      .join("  ")
      .trimEnd(),
  ).join("\n");
}

const NAME_ART = `${dotMatrix("FABIAN")}\n\n${dotMatrix("RAMOS")}`;

/* ---------- neofetch ---------- */

const SWATCHES = ["#021a05", "#04330b", "#065c10", "#029705", "#00c400", "#00fe00", "#7dff7d", "#c8ffc8"];

export function Neofetch() {
  const rows: [string, ReactNode][] = [
    ["name", profile.name],
    ["role", profile.headline],
    ["study", "B.Eng. Information Engineering, UPTP"],
    ["location", profile.location],
    ["focus", "vulnerability scanning, malware analysis, data science, LLM tooling"],
    ["projects", `${projects.length} repositories`],
    ["mail", <a key="mail" href={`mailto:${profile.email}`}>{profile.email}</a>],
  ];

  return (
    <div className="neofetch">
      <div className="nf-left">
        <h1 className="sr-only">{profile.name}</h1>
        <pre className="pixname" aria-hidden="true">
          {NAME_ART}
        </pre>
        <p className="nf-userhost">
          visitor<span className="dim">@</span>ramjavi
        </p>
        <p className="nf-sep" aria-hidden="true">
          ---------------
        </p>
        <dl className="nf-info">
          {rows.map(([k, v]) => (
            <div key={k} className="nf-row">
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="nf-right">
        <Ouroboros />
        <div className="nf-swatches" aria-hidden="true" data-reveal-block>
          {SWATCHES.map((c) => (
            <span key={c} style={{ background: c }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- ls: folders and the CV ---------- */

function FolderIcon() {
  return (
    <svg viewBox="0 0 18 14" className="icon" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M1.5 1.5h6l1 2h8v9h-15z" className="icon-fill" />
      <path d="M1.5 1.5h6l1 2h8v9h-15z M1.5 5.5h15" className="icon-line" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg viewBox="0 0 18 14" className="icon" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M4.5 .5h7l3 3v10h-10z" className="icon-fill" />
      <path d="M4.5 .5h7l3 3v10h-10z M11.5 .5v3h3" className="icon-line" />
      <path d="M6 6h7v1H6zM6 8h7v1H6zM6 10h5v1H6z" className="icon-text" />
    </svg>
  );
}

export function LsGrid({ onOpen }: { onOpen: (entry: DirEntry) => void }) {
  return (
    <ul className="ls-grid" aria-label="Home folder">
      {ENTRIES.map((entry) => (
        <li key={entry.key} data-reveal-block>
          <button
            type="button"
            className="ls-item"
            onClick={() => onOpen(entry)}
            aria-label={entry.kind === "file" ? "Open cv.pdf" : `Open ${entry.label} folder`}
          >
            {entry.kind === "folder" ? <FolderIcon /> : <FileIcon />}
            <span className="ls-label">{entry.kind === "folder" ? `${entry.label}/` : entry.label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ---------- help ---------- */

export function Help() {
  const rows: [string, string][] = [
    ["ls", "list the home folder"],
    ["cd <folder>", "open user, projects, exp, skills or contact"],
    ["cat <file>", "same as cd, for the files inside"],
    ["open cv.pdf", "open the CV in a new tab"],
    ["neofetch", "show the system summary again"],
    ["clear", "clear the screen"],
  ];
  return (
    <dl className="kv">
      {rows.map(([k, v]) => (
        <div key={k} className="kv-row">
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- user ---------- */

export function UserView() {
  return (
    <>
      <Window title="user/about.txt">
        <div className="about">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/avatar.jpg"
            alt="Ouroboros emblem used as Fabián's avatar"
            width={112}
            height={112}
            className={`${phosphorClass("/images/avatar.jpg")} about-avatar`}
          />
          <p className="reading">{profile.summary}</p>
        </div>
      </Window>
      <Window title="user/achievements.txt">
        <dl className="kv kv--wide">
          {achievements.map((a) => (
            <div key={a.title} className="kv-row">
              <dt className="bright">{a.figure}</dt>
              <dd>{a.detail}</dd>
            </div>
          ))}
        </dl>
      </Window>
    </>
  );
}

/* ---------- projects ---------- */

export function ProjectsView() {
  return (
    <>
      {projects.map((p) => (
        <Window
          key={p.slug}
          title={`projects/${p.slug}.md`}
          aside={p.status === "Shipped" ? "[shipped]" : "[in progress]"}
        >
          <article className="project" id={p.slug}>
            <h3 className="project-name">{p.name}</h3>
            <p className="dim">{p.tagline}</p>
            {p.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.image.src}
                alt={p.image.alt}
                width={p.image.width}
                height={p.image.height}
                loading="lazy"
                decoding="async"
                className={`${phosphorClass(p.image.src)} project-img project-img--${p.image.fit ?? "cover"}`}
              />
            )}
            <p className="reading">{p.description}</p>
            <ul className="dash-list">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <p className="project-stack">
              <span className="dim">stack: </span>
              {p.stack.join(", ")}
            </p>
            <p className="project-links">
              {p.repos.map((r) => (
                <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" className="key-link">
                  {r.label === "GitHub" ? "source on github" : `${r.label.toLowerCase()} source`}
                </a>
              ))}
            </p>
          </article>
        </Window>
      ))}
    </>
  );
}

/* ---------- exp ---------- */

function Log({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="log">
      {items
        .filter((item) => !item.draft)
        .map((item) => (
          <li key={`${item.title}-${item.org}`} className="log-row">
            <p className="log-period dim">{item.period}</p>
            <div>
              <h3 className="log-title">
                {item.title} <span className="dim">@ {item.org}</span>
              </h3>
              {item.bullets.length > 0 && (
                <ul className="dash-list">
                  {item.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
    </ol>
  );
}

export function ExpView() {
  const certs = certifications.filter((c) => !c.draft);
  return (
    <>
      <Window title="exp/work.log">
        <Log items={experience} />
      </Window>
      <Window title="exp/education.log">
        <Log items={education} />
      </Window>
      {certs.length > 0 && (
        <Window title="exp/certifications.txt">
          <dl className="kv">
            {certs.map((c) => (
              <div key={c.title} className="kv-row">
                <dt>{c.title}</dt>
                <dd className="dim">
                  {c.issuer}, {c.status.toLowerCase()}
                </dd>
              </div>
            ))}
          </dl>
        </Window>
      )}
      {!capstone.draft && (
        <Window title="exp/capstone.txt">
          <p>{capstone.title}</p>
          <p className="dim">
            {capstone.status}. {capstone.description}
          </p>
        </Window>
      )}
      <Window title="exp/community.txt">
        <ul className="dash-list">
          {volunteering.map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ul>
      </Window>
    </>
  );
}

/* ---------- skills ---------- */

export function SkillsView() {
  return (
    <Window title="skills/">
      <p className="bright">skills/</p>
      <ul className="tree">
        {skills.map((group, i) => (
          <li key={group.group} className="tree-row">
            <span className="tree-branch dim" aria-hidden="true">
              {i === skills.length - 1 ? "`-- " : "|-- "}
            </span>
            <span className="tree-group bright">{group.group.toLowerCase()}/</span>
            <span className="tree-items">{group.items.join("  ")}</span>
          </li>
        ))}
      </ul>
      <p className="dim tree-foot">
        {skills.length} directories, {skills.reduce((n, g) => n + g.items.length, 0)} files
      </p>
    </Window>
  );
}

/* ---------- contact ---------- */

export function ContactView() {
  const links: { key: string; value: string; href?: string }[] = [
    { key: "email", value: profile.email, href: `mailto:${profile.email}` },
    { key: "github", value: "github.com/ramjavii", href: profile.github },
    { key: "linkedin", value: "linkedin.com/in/fabian-ramos-demestri", href: profile.linkedin },
    { key: "phone", value: profile.phone, href: "tel:+886912435266" },
    { key: "based in", value: profile.location },
  ];
  return (
    <Window title="contact/links.txt">
      <p className="reading">Open to internships, junior engineering roles and security projects.</p>
      <dl className="kv">
        {links.map((l) => (
          <div key={l.key} className="kv-row">
            <dt>{l.key}</dt>
            <dd>
              {l.href ? (
                <a
                  href={l.href}
                  target={l.href.startsWith("http") ? "_blank" : undefined}
                  rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
                >
                  {l.value}
                </a>
              ) : (
                l.value
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="dim">© 2026 {profile.name}</p>
    </Window>
  );
}

/** Everything at once, for visitors without JavaScript. */
export function StaticSite() {
  return (
    <div className="static-site">
      <h1>{profile.name}</h1>
      <p>{profile.headline}</p>
      <UserView />
      <ProjectsView />
      <ExpView />
      <SkillsView />
      <ContactView />
      <p>
        <a href={profile.cvFile}>Download cv.pdf</a>
      </p>
    </div>
  );
}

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
  type Project,
  type TimelineItem,
} from "@/data/portfolio";

function SectionTitle({ path, children }: { path: string; children?: ReactNode }) {
  return (
    <header className="section-head">
      <h2 className="section-path">~/{path}</h2>
      {children && <p className="section-lede">{children}</p>}
    </header>
  );
}

export function About() {
  return (
    <section id="about" className="section">
      <SectionTitle path="about" />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/avatar.jpg"
            alt="Ouroboros emblem used as Fabián's avatar"
            width={96}
            height={96}
            className="portrait-frame h-24 w-24 shrink-0 object-cover"
          />
          <p className="reading-text">{profile.summary}</p>
        </div>
        <dl className="achievements">
          {achievements.map((a) => (
            <div key={a.title} className="achievement">
              <dt className="achievement-figure">{a.figure}</dt>
              <dd className="achievement-detail">{a.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const shipped = project.status === "Shipped";
  return (
    <article id={project.slug} className="dossier-card scroll-mt-28">
      <div className="dossier-corners" aria-hidden>
        <span />
        <span />
        <span />
        <span />
      </div>
      <header className="dossier-head">
        <h3 className="dossier-title">{project.name}</h3>
        <span className={`dossier-stamp${shipped ? " dossier-stamp--shipped" : ""}`}>
          {project.status}
        </span>
      </header>
      {project.image && (
        <a
          href={project.repos[0]?.url}
          target="_blank"
          rel="noopener noreferrer"
          className="dossier-image-frame"
          aria-label={`${project.name} on GitHub`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.image.src}
            alt={project.image.alt}
            width={project.image.width}
            height={project.image.height}
            loading="lazy"
            decoding="async"
            className={`dossier-image dossier-image--${project.image.fit ?? "cover"}`}
          />
        </a>
      )}
      <p className="dossier-tagline">{project.tagline}</p>
      <p className="dossier-body">{project.description}</p>
      <ul className="dossier-highlights">
        {project.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <ul className="dossier-stack" aria-label="Built with">
        {project.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <div className="dossier-links">
        {project.repos.map((r) => (
          <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" className="dossier-link">
            {r.label === "GitHub" ? "Source on GitHub" : `${r.label} source`}
          </a>
        ))}
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <section id="projects" className="section">
      <SectionTitle path="projects">Security tooling, data science and the web.</SectionTitle>
      <div className="grid gap-8 md:grid-cols-2">
        {projects.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </section>
  );
}

function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="timeline">
      {items
        .filter((item) => !item.draft)
        .map((item) => (
          <li key={`${item.title}-${item.org}`} className="timeline-item">
            <p className="timeline-period">{item.period}</p>
            <h4 className="timeline-title">{item.title}</h4>
            <p className="timeline-org">{item.org}</p>
            {item.bullets.length > 0 && (
              <ul className="timeline-bullets">
                {item.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
    </ol>
  );
}

export function Experience() {
  const certs = certifications.filter((c) => !c.draft);
  return (
    <section id="experience" className="section">
      <SectionTitle path="experience">Work, research and study so far.</SectionTitle>
      <div className="grid gap-14 md:grid-cols-2">
        <div>
          <h3 className="log-heading">$ cat experience.log</h3>
          <Timeline items={experience} />
        </div>
        <div className="space-y-14">
          <div>
            <h3 className="log-heading">$ cat education.log</h3>
            <Timeline items={education} />
          </div>
          {certs.length > 0 && (
            <div>
              <h3 className="log-heading">$ ls certifications/</h3>
              <ul className="plain-list">
                {certs.map((c) => (
                  <li key={c.title}>
                    <span className="plain-list-title">{c.title}</span>
                    <span className="plain-list-meta">
                      {c.issuer}, {c.status.toLowerCase()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!capstone.draft && (
            <div>
              <h3 className="log-heading">$ capstone --status</h3>
              <p className="plain-list-title">{capstone.title}</p>
              <p className="plain-list-meta">
                {capstone.status}. {capstone.description}
              </p>
            </div>
          )}
          <div>
            <h3 className="log-heading">$ cat community.txt</h3>
            <ul className="plain-list">
              {volunteering.map((v) => (
                <li key={v}>
                  <span className="plain-list-meta">{v}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Skills() {
  return (
    <section id="skills" className="section">
      <SectionTitle path="skills">Tools I reach for.</SectionTitle>
      <dl className="skills-table">
        {skills.map((group) => (
          <div key={group.group} className="skills-row">
            <dt className="skills-group">{group.group.toLowerCase()}</dt>
            <dd className="skills-items">
              {group.items.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Contact() {
  const links = [
    { label: "GitHub", value: "github.com/ramjavii", href: profile.github },
    { label: "LinkedIn", value: "linkedin.com/in/fabian-ramos-demestri", href: profile.linkedin },
    { label: "Phone", value: profile.phone, href: "tel:+886912435266" },
  ];

  return (
    <section id="contact" className="section">
      <SectionTitle path="contact">
        Open to internships, junior engineering roles and security projects.
      </SectionTitle>
      <a href={`mailto:${profile.email}`} className="contact-email">
        {profile.email}
      </a>
      <ul className="contact-links">
        {links.map((l) => (
          <li key={l.label}>
            <span className="contact-key">{l.label}</span>
            <a
              href={l.href}
              target={l.href.startsWith("http") ? "_blank" : undefined}
              rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="contact-link"
            >
              {l.value}
            </a>
          </li>
        ))}
        <li>
          <span className="contact-key">Based in</span>
          <span>{profile.location}</span>
        </li>
      </ul>
      <footer className="site-footer">© 2026 {profile.name}</footer>
    </section>
  );
}

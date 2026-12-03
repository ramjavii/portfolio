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
import { pickRevealVariant } from "@/lib/reveal/variants";
import { Reveal, RevealLi, SectionTitle } from "./Reveal";
import { TypedText } from "./TypedText";
import { Gauge } from "./Gauge";

export function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
      <SectionTitle index="01" title="about" />
      <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
        <Reveal variant="slide-left" className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/avatar.jpg"
            alt={`Portrait of ${profile.name}`}
            width={112}
            height={112}
            className="portrait-frame h-28 w-28 shrink-0 object-cover grayscale-[30%] transition hover:grayscale-0"
          />
          <p className="brief-text text-lg">
            <TypedText text={profile.summary} />
          </p>
        </Reveal>
        <Reveal variant="slide-right" delay={0.15} className="grid grid-cols-2 gap-4">
          {achievements.map((a, i) => (
            <div key={a.title} className="gauge-tile transition hover:-translate-y-1">
              <Gauge label="score" value={64 + i * 8} className="gauge--mini" />
              <p className="gauge-tile-title mt-2 text-xl font-bold">
                <TypedText text={a.title} />
              </p>
              <p className="gauge-tile-detail mt-1 text-xs leading-5">
                <TypedText text={a.detail} />
              </p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <Reveal variant={pickRevealVariant(index)} delay={index * 0.08} className="h-full">
      <article className="dossier-card group flex h-full flex-col p-6 transition duration-300 hover:-translate-y-1">
        <div className="dossier-corners" aria-hidden>
          <span />
          <span />
          <span />
          <span />
        </div>
        <header className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="dossier-index text-xs">
              <TypedText text={`[${String(index + 1).padStart(2, "0")}] ${project.status}`} />
            </p>
            <h3 className="dossier-title mt-1 text-xl font-semibold">
              <TypedText text={project.name} />
            </h3>
          </div>
          <div className="mt-1 flex items-center gap-3">
            <span
              className={`dossier-status ${
                project.status === "Shipped" ? "dossier-status--live" : ""
              }`}
              aria-hidden
            />
            <Gauge
              label={project.status === "Shipped" ? "stable" : "build"}
              value={project.status === "Shipped" ? 88 : 54}
              className="gauge--mini"
            />
          </div>
        </header>
        {project.image && (
          <a
            href={project.repos[0]?.url}
            target="_blank"
            rel="noopener noreferrer"
            className="dossier-image-frame group/img mt-4 overflow-hidden"
            aria-label={`${project.name} image, open repository`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.image.src}
              alt={project.image.alt}
              loading="lazy"
              className={`h-56 w-full transition duration-500 group-hover/img:scale-[1.03] ${
                project.image.position === "contain" ? "bg-bg object-contain p-2" : "object-cover object-top"
              }`}
            />
          </a>
        )}
        <p className="dossier-accent mt-4 text-sm font-medium">
          <TypedText text={project.tagline} />
        </p>
        <p className="dossier-muted mt-3 text-sm leading-6">
          <TypedText text={project.description} />
        </p>
        <ul className="mt-4 space-y-1.5 text-xs">
          {project.highlights.map((h) => (
            <li key={h} className="flex gap-2">
              <span className="dossier-accent">&gt;</span>
              <span className="dossier-ink">
                <TypedText text={h} />
              </span>
            </li>
          ))}
        </ul>
        <ul className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((s) => (
            <li key={s} className="dossier-chip px-2 py-0.5 text-[11px]">
              {s}
            </li>
          ))}
        </ul>
        <div className="dossier-meter mt-5" aria-hidden>
          <span style={{ width: project.status === "Shipped" ? "88%" : "54%" }} />
        </div>
        <div className="mt-auto flex flex-wrap gap-3 pt-6 text-sm">
          {project.repos.map((r) => (
            <a
              key={r.url}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="dossier-link underline-offset-4 hover:underline"
            >
              {r.label} ↗
            </a>
          ))}
        </div>
      </article>
    </Reveal>
  );
}

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
      <SectionTitle index="02" title="projects" />
      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} index={i} />
        ))}
      </div>
    </section>
  );
}

function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="journal-panel relative">
      {items.map((item, i) => (
        <RevealLi
          key={`${item.title}-${item.org}`}
          variant={pickRevealVariant(i)}
          delay={i * 0.1}
          className="journal-item mb-8 last:mb-0"
        >
          <span className="journal-dot absolute -left-[35px] mt-1.5 shrink-0" aria-hidden />
          <p className="journal-label text-xs">
            <TypedText text={item.period} />
          </p>
          <h3 className="journal-title font-semibold">
            <TypedText text={item.title} />
          </h3>
          <p className="journal-org text-sm">
            <TypedText text={item.org} />
          </p>
          {item.bullets.length > 0 && (
            <ul className="journal-bullets mt-2 space-y-1 text-sm text-muted">
              {item.bullets.map((b) => (
                <li key={b} className="flex gap-2">
                  <span className="text-accent-dim">-</span>
                  <span>
                    <TypedText text={b} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </RevealLi>
      ))}
    </ol>
  );
}

export function Experience() {
  return (
    <section id="experience" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
      <SectionTitle index="03" title="experience" />
      <div className="grid gap-12 md:grid-cols-2">
        <div>
          <h3 className="mb-6 log-heading text-sm">
            <TypedText text="$ cat experience.log" />
          </h3>
          <Timeline items={experience} />
        </div>
        <div className="space-y-12">
          <div>
            <h3 className="mb-6 log-heading text-sm">
              <TypedText text="$ cat education.log" />
            </h3>
            <Timeline items={education} />
          </div>
          <div>
            <h3 className="mb-4 log-heading text-sm">
              <TypedText text="$ ls certifications/" />
            </h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {certifications.map((c, i) => (
                <RevealLi
                  key={c.title}
                  variant={pickRevealVariant(i)}
                  delay={i * 0.05}
                  className="cert-item p-3"
                >
                  <p className="text-sm font-medium text-accent">
                    <TypedText text={c.title} />
                  </p>
                  <p className="text-xs text-muted">
                    <TypedText text={`${c.issuer} · ${c.status}`} />
                  </p>
                </RevealLi>
              ))}
            </ul>
          </div>
          <Reveal variant="flip" className="capstone-panel p-4">
            <p className="text-xs text-warn">
              <TypedText text="$ capstone --status" />
            </p>
            <p className="mt-1 font-semibold text-accent">
              <TypedText text={capstone.title} />
            </p>
            <p className="text-xs text-muted">
              <TypedText text={`${capstone.status} · ${capstone.description}`} />
            </p>
          </Reveal>
          <div>
            <h3 className="mb-4 log-heading text-sm">
              <TypedText text="$ cat community.txt" />
            </h3>
            <ul className="volunteer-list space-y-2 text-sm">
              {volunteering.map((v) => (
                <li key={v}>
                  - <TypedText text={v} />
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
    <section id="skills" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
      <SectionTitle index="04" title="skills" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((group, i) => (
          <Reveal
            key={group.group}
            variant={pickRevealVariant(i)}
            delay={i * 0.06}
            className="copper-plate p-5"
          >
            <p className="copper-label mb-3 text-xs uppercase tracking-widest">
              <TypedText text={group.group} />
            </p>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li key={item} className="copper-chip px-2.5 py-1 text-xs transition">
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Contact() {
  const links = [
    { label: "email", value: profile.email, href: `mailto:${profile.email}` },
    { label: "phone", value: profile.phone, href: "tel:+886912435266" },
    { label: "github", value: "github.com/ramjavii", href: profile.github },
    { label: "linkedin", value: "linkedin.com/in/fabian-ramos-demestri", href: profile.linkedin },
    { label: "location", value: profile.location, href: undefined },
  ];

  return (
    <section id="contact" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
      <SectionTitle index="05" title="contact" />
      <Reveal variant="zoom-blur" className="telegraph-panel p-6 sm:p-10">
        <p className="telegraph-lead mb-6 text-lg">
          <TypedText text="Open to internships, junior engineering roles, and security projects. Let's talk." />
        </p>
        <ul className="space-y-3 text-sm">
          {links.map((l) => (
            <li key={l.label} className="flex flex-wrap gap-3">
              <span className="telegraph-key w-24">{l.label}:</span>
              {l.href ? (
                <a
                  href={l.href}
                  target={l.href.startsWith("http") ? "_blank" : undefined}
                  rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="telegraph-link underline-offset-4 hover:underline"
                >
                  {l.value}
                </a>
              ) : (
                <span>{l.value}</span>
              )}
            </li>
          ))}
        </ul>
        <a
          href={`mailto:${profile.email}`}
          className="brass-button mt-8 px-5 py-2.5 text-sm"
        >
          ./send-email
        </a>
      </Reveal>
      <footer className="site-footer mt-16 text-center text-xs">
        © 2026 {profile.name} · built with Next.js
      </footer>
    </section>
  );
}

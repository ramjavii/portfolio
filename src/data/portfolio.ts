export const profile = {
  name: "Fabián Ramos Demestri",
  handle: "ramjavii",
  headline: "Cybersecurity enthusiast & software engineer",
  location: "Asunción, Paraguay",
  summary:
    "Information Engineering student building secure, efficient systems. I work across vulnerability scanning, malware analysis, data science, LLM tooling, and full-stack web development, and I enjoy analysing complex systems end to end.",
  email: "fabianramosdemestri@gmail.com",
  phone: "+886 912 435 266",
  github: "https://github.com/ramjavii",
  linkedin: "https://www.linkedin.com/in/fabian-ramos-demestri-678b02322",
  cvFile: "/FabianRamosCV.pdf",
};

export type ProjectImage = { src: string; alt: string; width: number; height: number; fit?: "cover" | "contain" };

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  highlights: string[];
  status: "Shipped" | "In progress";
  repos: { label: string; url: string }[];
  images: ProjectImage[];
};

export const projects: Project[] = [
  {
    slug: "nestsecure",
    name: "NestSecure",
    tagline: "On-premise vulnerability scanner orchestrating multiple engines",
    description:
      "Scans corporate networks with Nmap, OpenVAS, OWASP ZAP and Nuclei, correlates findings with CVEs via the NVD API, and generates PDF/HTML/Excel reports. Designed to run fully on-premise.",
    stack: ["Python", "FastAPI", "PostgreSQL", "TimescaleDB", "Celery", "Redis", "React", "TypeScript", "Docker"],
    highlights: [
      "Multi-engine orchestration: Nmap, OpenVAS, ZAP, Nuclei",
      "Automatic CVE correlation through the NVD API",
      "Alerting via email, Slack and webhooks",
      "Dockerised deployment target: a small Intel NUC or Linux server",
    ],
    status: "In progress",
    repos: [{ label: "GitHub", url: "https://github.com/ramjavii/nestsecure" }],
    images: [
      {
        src: "/images/nestsecure-vulnerabilities.webp",
        alt: "NestSecure vulnerabilities view listing findings by severity, CVE and status (sample lab data)",
        width: 1600,
        height: 1000,
        fit: "cover",
      },
      {
        src: "/images/nestsecure-pipeline.webp",
        alt: "NestSecure pipeline: scan engines, Celery workers, CVE correlation and reports",
        width: 1200,
        height: 750,
        fit: "contain",
      },
    ],
  },
  {
    slug: "pesentinel",
    name: "peSentinel",
    tagline: "Windows PE malware analyser built on OS protection concepts",
    description:
      "Analyses Windows PE files with hash reputation, PE heuristics (entropy, packers, suspicious imports) and YARA signatures, then combines the signals into a benign / suspicious / malicious verdict with a confidence score.",
    stack: ["Python", "Typer", "YARA", "mypy", "ruff", "pytest"],
    highlights: [
      "Access matrix, capabilities and least-privilege protection domains",
      "Tripwire-style integrity checks and audit logging",
      "155+ tests, strict mypy on the core, ruff linting",
      "Signed JSON reports and offline mode",
    ],
    status: "Shipped",
    repos: [{ label: "GitHub", url: "https://github.com/ramjavii/peSentinel" }],
    images: [
      {
        src: "/images/pesentinel-report.webp",
        alt: "peSentinel report for a demo sample: 85% threat score, per-signal votes and section entropy",
        width: 1600,
        height: 1000,
        fit: "cover",
      },
      {
        src: "/images/pesentinel-verdict.webp",
        alt: "peSentinel flow from PE file through three signals to a verdict",
        width: 1200,
        height: 750,
        fit: "contain",
      },
    ],
  },
  {
    slug: "churn-predictor",
    name: "Churn Predictor",
    tagline: "Predicting GitHub user churn with ML, PCA, SVD and network analysis",
    description:
      "An end-to-end data science project built on 300 scraped GitHub profiles. It engineers 23 features, compares four feature-selection methods, runs PCA and an SVD recommender, and adds co-interest graph features using PageRank. Served through a Dockerised FastAPI app.",
    stack: ["Python", "scikit-learn", "networkx", "FastAPI", "Docker", "Jupyter"],
    highlights: [
      "Random Forest churn model served via /predict",
      "Personalised language and activity recommendations via /recommend",
      "Full analysis notebook (63 cells, executed)",
      "Dataset scraped from the GitHub API",
    ],
    status: "Shipped",
    repos: [{ label: "GitHub", url: "https://github.com/ramjavii/churn-predictor" }],
    images: [
      {
        src: "/images/churn-dashboard.webp",
        alt: "Churn Predictor dashboard with headline metrics, risk distribution and the PCA user map",
        width: 1600,
        height: 1000,
        fit: "cover",
      },
      {
        src: "/images/churn-pipeline.webp",
        alt: "Churn Predictor pipeline from GitHub data to the FastAPI endpoints",
        width: 1200,
        height: 750,
        fit: "contain",
      },
    ],
  },
  {
    slug: "jompt",
    name: "JOMPT",
    tagline: "LLM routing proxy that picks the best model for each prompt",
    description:
      "Sends each prompt to a decision model that selects one model from a ranked catalogue of 44 free models, using calibrated probabilities. Exposes a FastAPI service with chat routing, rankings, usage stats and an optional API key.",
    stack: ["Python", "FastAPI", "pytest", "YAML"],
    highlights: [
      "Capability scoring from model metadata with curated overrides",
      "Re-ranking pipeline with an audit log of every run",
      "Keyless CLI selector and a REST API",
      "Per-model token usage statistics",
    ],
    status: "Shipped",
    repos: [{ label: "GitHub", url: "https://github.com/ramjavii/JOMPT" }],
    images: [
      {
        src: "/images/jompt-routing.webp",
        alt: "JOMPT routing flow from prompt to the chosen model",
        width: 1200,
        height: 750,
        fit: "contain",
      },
      {
        src: "/images/jompt-select.webp",
        alt: "Terminal output of the JOMPT model selector returning a model id",
        width: 938,
        height: 173,
        fit: "contain",
      },
    ],
  },
  {
    slug: "delta",
    name: "Delta: OOP Final Project",
    tagline: "Team web app for the UPTP Object-Oriented Programming course",
    description:
      "A four-person team project. I worked on the Next.js and TypeScript frontend, which is built around reusable components, context-based state and hooks. The C++/Qt backend provides JWT auth, REST routes and SQLite persistence on port 8080.",
    stack: ["TypeScript", "Next.js", "Tailwind CSS", "C++", "Qt", "SQLite", "JWT"],
    highlights: [
      "Frontend: Next.js app router, Context API, custom hooks, middleware auth",
      "Backend: C++17 with Qt, CMake, custom HTTP routing",
      "Modules for exams, calendar, forum, rankings and dashboards",
      "Team of four: Ignacio Elizeche, Efraín Brítez, Joaquín Fernández, Fabián Ramos",
    ],
    status: "Shipped",
    repos: [
      { label: "Frontend", url: "https://github.com/ignacioelizeche/Frontend-Delta" },
      { label: "Backend", url: "https://github.com/ignacioelizeche/Backend-Delta" },
    ],
    images: [
      {
        src: "/images/delta-dashboard.webp",
        alt: "Delta student dashboard with level, streak, upcoming events, achievements and leaderboard (sample data)",
        width: 1600,
        height: 1000,
        fit: "cover",
      },
      {
        src: "/images/delta-architecture.webp",
        alt: "Delta architecture: Next.js frontend, REST and JWT, C++/Qt backend, SQLite",
        width: 1200,
        height: 750,
        fit: "contain",
      },
    ],
  },
];

export type TimelineItem = {
  title: string;
  org: string;
  period: string;
  bullets: string[];
  draft?: boolean;
};

export const experience: TimelineItem[] = [
  {
    title: "Network Architecture Upgrade",
    org: "QUIMALFA",
    period: "Nov 2025 - Present",
    bullets: [
      "Assisting in optimising the company's network architecture",
      "Configuring Cisco switches and implementing VLAN segmentation",
    ],
  },
  {
    title: "Developer Intern",
    org: "Opentech",
    period: "TBD - 2 months",
    bullets: ["Software development internship at a Paraguayan dev company"],
    draft: true,
  },
  {
    title: "RFID Collision Algorithm Research",
    org: "UPTP",
    period: "Jun 2025 - Present",
    bullets: [
      "Co-authoring an academic paper on a novel algorithm for resolving RFID bit collisions",
      "Preparing the manuscript for publication",
    ],
  },
  {
    title: "App Development",
    org: "UPTP",
    period: "Mar 2024 - Jun 2024",
    bullets: [
      "Optimised and encrypted data transfer with tokenisation",
      "Built a continuous authentication protocol for secure app navigation",
      "Stack: C++, JavaScript, Next.js, CSS",
    ],
  },
];

export const education: TimelineItem[] = [
  {
    title: "B.Eng. Information Engineering",
    org: "Universidad Politécnica Taiwán Paraguay (UPTP)",
    period: "Mar 2024 - Present",
    bullets: ["Top-ranked entrant in the admission cohort"],
  },
  {
    title: "High School Diploma, Basic Sciences",
    org: "Colegio Santa Caterina da Siena",
    period: "Feb 2020 - Nov 2023",
    bullets: [],
  },
];

export const achievements: { figure: string; title: string; detail: string }[] = [
  {
    figure: "Top 4",
    title: "Top 4",
    detail: "International Cybersecurity Contest (Atlantic Council, Cyber 9/12 Strategy Challenge)",
  },
  {
    figure: "Gold",
    title: "Gold medals",
    detail: "Multiple gold medals and top departmental performance at OMAPA, the national math olympiad",
  },
  {
    figure: "#1",
    title: "National Top 1",
    detail: "Ranked National Top 1, Top 3 and Top 4 across editions of the KANGURO mathematics competition",
  },
  {
    figure: "10+",
    title: "10+ machines",
    detail: "Solved 10+ entry-level machines on Hack The Box and TryHackMe; completed the HTB Academy module",
  },
];

export const certifications: { title: string; issuer: string; status: string; draft?: boolean }[] = [
  { title: "NVIDIA certification 1", issuer: "NVIDIA", status: "Details to add", draft: true },
  { title: "NVIDIA certification 2", issuer: "NVIDIA", status: "Details to add", draft: true },
  { title: "NVIDIA certification 3", issuer: "NVIDIA", status: "Details to add", draft: true },
  { title: "NVIDIA certification 4", issuer: "NVIDIA", status: "Details to add", draft: true },
  { title: "Blue Team course", issuer: "LNXNetwork", status: "Completed" },
];

export const capstone = {
  title: "Capstone Project",
  status: "In progress",
  description: "Details to add.",
  draft: true,
};

export const skills: { group: string; items: string[] }[] = [
  { group: "Security", items: ["Nmap", "OpenVAS", "OWASP ZAP", "Nuclei", "YARA", "Hack The Box", "TryHackMe", "Blue Team"] },
  { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "C++", "SQL"] },
  { group: "Backend & Data", items: ["FastAPI", "Celery", "PostgreSQL", "scikit-learn", "Docker"] },
  { group: "Frontend", items: ["Next.js", "React", "Tailwind CSS"] },
  { group: "Networking", items: ["Cisco IOS", "VLAN segmentation", "DHCP", "DNS"] },
];

export const volunteering = [
  "TECHO volunteer and community administrator, Luque",
  "Volunteer, Banco de Alimentos (2025)",
];

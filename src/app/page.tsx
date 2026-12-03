import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { About, Contact, Experience, Projects, Skills } from "@/components/Sections";
import { IntroGate } from "@/components/IntroGate";

export default function Home() {
  return (
    <IntroGate>
      <a
        href="#projects"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-bg"
      >
        Skip to projects
      </a>
      <Nav />
      <main className="workstation-screen flex-1">
        <Hero />
        <About />
        <Projects />
        <Experience />
        <Skills />
        <Contact />
      </main>
    </IntroGate>
  );
}

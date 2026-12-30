import { createFileRoute } from "@tanstack/react-router";
import { Preloader } from "@/components/portfolio/Preloader";
import { AmbientBackdrop } from "@/components/portfolio/AmbientBackdrop";
import { CustomCursor } from "@/components/portfolio/CustomCursor";
import { Nav } from "@/components/portfolio/Nav";
import { Hero } from "@/components/portfolio/Hero";
import { About } from "@/components/portfolio/About";
import { TechStack } from "@/components/portfolio/TechStack";
import { FeaturedProject } from "@/components/portfolio/FeaturedProject";
import { Projects } from "@/components/portfolio/Projects";
import { Certifications } from "@/components/portfolio/Certifications";
import { Contact } from "@/components/portfolio/Contact";
import { Footer } from "@/components/portfolio/Footer";
import { ScrollStateProvider } from "@/components/portfolio/ScrollContext";
import { IconRail } from "@/components/portfolio/IconRail";
import { ButtonEffects } from "@/components/portfolio/ButtonEffects";
import { SectionReveal } from "@/components/portfolio/ui-bits";

const title = "Nellaballi Kishan Kumar — AI & Full-Stack Developer";
const description =
  "Portfolio of Nellaballi Kishan Kumar, B.Tech AI & Data Science student building AI agents, full-stack web apps and data solutions. Creator of RedoraAI.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
  }),
  component: Portfolio,
});

function Portfolio() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Nellaballi Kishan Kumar",
    jobTitle: "AI & Full-Stack Developer",
    email: "mailto:nelaballikishanreddy@gmail.com",
    url: "https://github.com/kishan574547",
    sameAs: [
      "https://github.com/kishan574547",
      "https://www.linkedin.com/in/nkishan574/",
      "https://leetcode.com/u/kishan574547/",
    ],
    alumniOf: "Saveetha School of Engineering",
  };

  return (
    <ScrollStateProvider>
      <div className="relative min-h-screen overflow-x-clip bg-background">
        <AmbientBackdrop />
        <CustomCursor />
        <Preloader />
        <ButtonEffects />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Nav />
        <IconRail />
        <main className="relative z-10 pl-0 min-[900px]:pl-24">
          <Hero />
          <SectionReveal>
            <About />
          </SectionReveal>
          <SectionReveal>
            <TechStack />
          </SectionReveal>
          <SectionReveal>
            <FeaturedProject />
          </SectionReveal>
          <SectionReveal>
            <Projects />
          </SectionReveal>
          <SectionReveal>
            <Certifications />
          </SectionReveal>
          <SectionReveal>
            <Contact />
          </SectionReveal>
        </main>
        <Footer />
      </div>
    </ScrollStateProvider>
  );
}

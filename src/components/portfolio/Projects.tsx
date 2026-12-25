import { ArrowUpRight, BarChart3, Github } from "lucide-react";
import { DATA_PROJECTS, PROJECTS } from "@/data/portfolio";
import { Chip, Reveal, SectionHeading, TiltCard } from "./ui-bits";

export function Projects() {
  return (
    <section id="projects" className="relative py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            eyebrow="More work"
            title="Other things I've built"
            description="Production web apps built for real users — each one deployed and live."
          />
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.name} delay={i * 80}>
              <TiltCard className="h-full rounded-2xl">
                <article className="glass-panel flex h-full flex-col overflow-hidden rounded-2xl">
                  <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-surface-2">
                    <img
                      src={p.image}
                      alt={`${p.name} website preview`}
                      loading="lazy"
                      className="size-full object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-lg font-semibold">{p.name}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {p.blurb}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {p.tech.map((t) => (
                        <Chip key={t}>{t}</Chip>
                      ))}
                    </div>
                    <div className="mt-6 flex flex-col gap-2.5">
                      {p.live ? (
                        <a
                          href={p.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                        >
                          Live demo <ArrowUpRight className="size-4" />
                        </a>
                      ) : null}
                      {p.repo ? (
                        <a
                          href={p.repo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-border bg-surface/70 px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2"
                        >
                          <Github className="size-4" /> View code
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="glass-panel mt-6 rounded-2xl p-7">
            <div className="flex items-center gap-2 text-primary-glow">
              <BarChart3 className="size-4" />
              <h3 className="font-display text-lg font-semibold text-foreground">
                {DATA_PROJECTS.name}
              </h3>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {DATA_PROJECTS.items.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-surface-2/40 p-5"
                >
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                  <p className="mt-2 text-xs text-primary-glow">{item.year}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {DATA_PROJECTS.tech.map((t) => (
                <Chip key={t}>{t}</Chip>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

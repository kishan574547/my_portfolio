import { GraduationCap, MapPin, Sparkles, Trophy } from "lucide-react";
import { Reveal, SectionHeading, TiltCard } from "./ui-bits";
import { STATS } from "@/data/portfolio";

const education = [
  {
    school: "Saveetha School of Engineering, Chennai",
    degree: "B.Tech — Artificial Intelligence & Data Science",
    period: "2023 — 2027 · 3rd year",
    note: "CGPA 9.24 / 10",
  },
  {
    school: "Sri Chaitanya Junior College, Tirupati",
    degree: "Intermediate — MPC",
    period: "2021 — 2023",
    note: "94%",
  },
  {
    school: "Sri Chaitanya Techno School, Tirupati",
    degree: "Schooling — SSC",
    period: "2021",
    note: "95%",
  },
];

export function About() {
  return (
    <section id="about" className="relative py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            eyebrow="About"
            title="Building AI that actually ships"
            description="I like turning messy real-world problems into working products — from multi-agent AI assistants to full-stack booking platforms and data pipelines."
          />
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-5">
          <Reveal className="lg:col-span-3">
            <TiltCard className="glass-panel h-full rounded-2xl p-7 shadow-[var(--shadow-elegant)]">
              <div className="flex items-center gap-2 text-primary-glow">
                <Sparkles className="size-4" />
                <span className="text-xs font-semibold tracking-[0.16em] uppercase">Who I am</span>
              </div>
              <p className="mt-4 text-left leading-7 text-pretty text-muted-foreground">
                I&apos;m a third-year B.Tech student in Artificial Intelligence &amp; Data Science,
                focused on agentic AI systems and full-stack engineering. My flagship project,{" "}
                <span className="font-semibold text-foreground">RedoraAI</span>, is a personal AI
                executive assistant with multi-agent routing, long-term memory and nine integrated
                productivity tools — designed, built and deployed end to end.
              </p>
              <p className="mt-4 text-left leading-7 text-pretty text-muted-foreground">
                Alongside AI work I ship production web apps for real clients — a real-estate
                listing platform with an admin portal, a salon booking system with automated email
                confirmations, and event reminder tooling. On the data side I work with Python,
                Pandas and Scikit-learn on analytics and fraud-detection models.
              </p>

              <div className="mt-6 flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2/50 px-3 py-1.5">
                  <MapPin className="size-4 text-primary-glow" /> Chennai, India
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2/50 px-3 py-1.5">
                  <Trophy className="size-4 text-primary-glow" /> Best Student Award 2025
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2/50 px-3 py-1.5">
                  <GraduationCap className="size-4 text-primary-glow" /> CGPA 9.24
                </span>
              </div>
            </TiltCard>
          </Reveal>

          <div className="grid gap-6 lg:col-span-2">
            <Reveal delay={80}>
              <div className="glass-panel rounded-2xl p-6">
                <h3 className="font-display text-lg font-semibold">Education</h3>
                <ol className="mt-5 space-y-5">
                  {education.map((e) => (
                    <li key={e.school} className="relative border-l border-border pl-5">
                      <span className="absolute -left-[5px] top-1.5 size-2.5 rounded-full bg-primary-glow" />
                      <p className="text-sm font-semibold">{e.degree}</p>
                      <p className="text-sm text-muted-foreground">{e.school}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {e.period} · <span className="text-primary-glow">{e.note}</span>
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>

            <Reveal delay={160}>
              <div className="grid grid-cols-2 gap-4">
                {STATS.map((s) => (
                  <div key={s.label} className="glass-panel rounded-2xl p-5 text-center">
                    <p className="font-display text-3xl font-bold text-primary-glow">
                      {s.value}
                      {s.suffix}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

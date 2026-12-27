import { useEffect, useRef, useState } from "react";
import { GraduationCap, MapPin, Sparkles, Trophy } from "lucide-react";
import { STATS } from "@/data/portfolio";
import { Reveal, SectionHeading, TiltCard } from "./ui-bits";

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

function AnimatedStatValue({
  value,
  suffix,
  decimals = 0,
}: {
  value: number;
  suffix: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [display, setDisplay] = useState<string>(() =>
    decimals > 0 ? value.toFixed(decimals) : String(value),
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(decimals > 0 ? value.toFixed(decimals) : String(value));
      return;
    }

    let rafId = 0;
    let started = false;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || started) return;
        started = true;
        io.disconnect();

        const duration = 800;
        const startTime = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const cur = value * eased;
          setDisplay(decimals > 0 ? cur.toFixed(decimals) : String(Math.round(cur)));
          if (t < 1) {
            rafId = requestAnimationFrame(step);
          } else {
            setDisplay(decimals > 0 ? value.toFixed(decimals) : String(value));
          }
        };
        rafId = requestAnimationFrame(step);
      },
      { threshold: 0.25 },
    );

    io.observe(el);
    return () => {
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [decimals, value]);

  return (
    <p ref={ref} className="font-display text-3xl font-bold text-primary-glow tabular-nums">
      {display}
      {suffix}
    </p>
  );
}

export function About() {
  return (
    <section id="about" className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 min-[900px]:pl-[152px]">
        <div className="mx-auto w-full max-w-6xl">
          <Reveal>
            <SectionHeading
              eyebrow="About"
              title="Building AI that actually ships"
              description="I like turning messy real-world problems into working products — from multi-agent AI assistants to full-stack booking platforms and data pipelines."
            />
          </Reveal>

          <div className="mt-10 grid gap-6 lg:grid-cols-5">
            <Reveal direction="left" delay={160} className="lg:col-span-3">
              <TiltCard className="glass-panel h-full rounded-2xl p-7 shadow-[var(--shadow-elegant)]">
                <div className="flex items-center gap-2 text-primary-glow">
                  <Sparkles className="size-4" />
                  <span className="text-xs font-semibold tracking-[0.16em] uppercase">
                    Who I am
                  </span>
                </div>
                <p className="mt-4 text-left leading-7 text-pretty text-muted-foreground">
                  I&apos;m a third-year B.Tech student in Artificial Intelligence &amp; Data
                  Science, focused on agentic AI systems and full-stack engineering. My flagship
                  project, <span className="font-semibold text-foreground">RedoraAI</span>, is a
                  personal AI executive assistant with multi-agent routing, long-term memory and
                  nine integrated productivity tools — designed, built and deployed end to end.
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
              <Reveal direction="right" delay={230}>
                <div className="glass-panel rounded-2xl p-6">
                  <h3 className="font-display text-lg font-semibold">Education</h3>
                  <ol className="relative mt-5 space-y-5">
                    <span
                      aria-hidden="true"
                      className="absolute top-2 bottom-2 left-0 w-px origin-top bg-border"
                    />
                    {education.map((e, idx) => (
                      <li
                        key={e.school}
                        className="relative pl-5 transition-opacity duration-500"
                        style={{ transitionDelay: `${idx * 80}ms` }}
                      >
                        <span className="absolute -left-[5px] top-1.5 size-2.5 rounded-full border-2 border-surface bg-primary-glow" />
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

              <Reveal delay={300}>
                <div className="grid grid-cols-2 gap-4">
                  {STATS.map((s) => (
                    <div key={s.label} className="glass-panel rounded-2xl p-5 text-center">
                      <AnimatedStatValue
                        value={s.value}
                        suffix={s.suffix}
                        decimals={"decimals" in s ? s.decimals : 0}
                      />
                      <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { ArrowUpRight, Github, Sparkles, Target, Wand2, CheckCircle2 } from "lucide-react";
import { FEATURED } from "@/data/portfolio";
import { Chip, Reveal, TiltCard } from "./ui-bits";

export function FeaturedProject() {
  return (
    <section id="featured" className="relative py-14 sm:py-16">
      <div
        aria-hidden
        className="absolute inset-x-0 top-1/4 -z-10 h-96 opacity-60"
        style={{ background: "var(--gradient-hero)" }}
      />
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <div className="flex flex-col items-center text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-semibold tracking-[0.18em] text-primary-glow uppercase">
              <Sparkles className="size-3.5" /> Featured project
            </span>
            <h2 className="mt-5 text-3xl font-bold sm:text-5xl">
              {FEATURED.name} — <span className="text-gradient">{FEATURED.tagline}</span>
            </h2>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <TiltCard intensity={6} className="mt-10 rounded-3xl">
            <div className="glass-panel overflow-hidden rounded-3xl shadow-[var(--shadow-elegant)]">
              {/* Browser Mockup Window */}
              <div className="relative border-b border-border/80 bg-slate-950/80">
                {/* Browser Header Bar */}
                <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-4 py-2.5 backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <span className="size-3 rounded-full bg-rose-500/90 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                    <span className="size-3 rounded-full bg-amber-500/90 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
                    <span className="size-3 rounded-full bg-emerald-500/90 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-4 py-1 text-xs font-mono text-cyan-300/90 shadow-inner">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    https://redora-ai.vercel.app/
                  </div>
                  <div className="w-12" />
                </div>
                {/* Bright & Clear Screenshot */}
                <div className="group relative overflow-hidden bg-slate-950">
                  <img
                    src="/redora-dashboard.png"
                    alt="RedoraAI Personal AI Executive Assistant Dashboard"
                    className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.01]"
                    loading="eager"
                  />
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
                </div>
              </div>



              <div className="grid gap-10 p-7 sm:p-10 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-8">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <div className="flex items-center gap-2 text-destructive/90">
                        <Target className="size-4" />
                        <h3 className="text-sm font-semibold tracking-[0.14em] uppercase">Problem</h3>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{FEATURED.problem}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-primary-glow">
                        <Wand2 className="size-4" />
                        <h3 className="text-sm font-semibold tracking-[0.14em] uppercase">Solution</h3>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{FEATURED.solution}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold tracking-[0.14em] text-primary-glow uppercase">
                      AI capabilities
                    </h3>
                    <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {FEATURED.aiFeatures.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary-glow" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-border bg-surface-2/40 p-5">
                    <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      Agent workflow
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {FEATURED.workflow.map((step, i) => (
                        <span key={step} className="flex items-center gap-2">
                          <span className="rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-sm font-medium text-foreground">
                            {step}
                          </span>
                          {i < FEATURED.workflow.length - 1 ? (
                            <span className="text-primary-glow">→</span>
                          ) : null}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold tracking-[0.14em] text-primary-glow uppercase">
                      Key achievements
                    </h3>
                    <div className="mt-4 space-y-4">
                      {FEATURED.achievements.map((a) => (
                        <div key={a.title} className="rounded-xl border border-border bg-surface-2/40 p-4">
                          <p className="text-sm font-semibold">{a.title}</p>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{a.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold tracking-[0.14em] text-primary-glow uppercase">
                      Tech stack
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {FEATURED.stack.map((t) => (
                        <Chip key={t}>{t}</Chip>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <a
                      href={FEATURED.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
                      style={{ background: "var(--gradient-primary)" }}
                    >
                      Live demo <ArrowUpRight className="size-4" />
                    </a>
                    <a
                      href={FEATURED.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-surface/70 px-5 py-3 text-sm font-semibold transition-colors hover:bg-surface-2"
                    >
                      <Github className="size-4" /> View code
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </div>
    </section>
  );
}

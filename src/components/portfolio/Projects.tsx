import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowLeft, ArrowUpRight, BarChart3, Github } from "lucide-react";
import { DATA_PROJECTS, PROJECTS, type Project } from "@/data/portfolio";

function CaseStudyModal({
  project,
  index,
  total,
  onClose,
  closeButtonRef,
}: {
  project: Project;
  index: number;
  total: number;
  onClose: () => void;
  closeButtonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} case study`}
      onClick={onClose}
      className="fixed inset-0 z-[95] overflow-y-auto bg-[#060b18]/95 backdrop-blur-md"
    >
      <div onClick={(e) => e.stopPropagation()} className="mx-auto min-h-full max-w-5xl shadow-2xl">
        {/* Dark Navy Header (sticky so Close/Back stays reachable while scrolling) */}
        <header className="sticky top-0 z-20 bg-[#060b18] px-6 pt-8 pb-10 text-[#f5efe2] sm:px-12 sm:pt-12 sm:pb-14">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#e24433]" />
              <span className="text-xs font-semibold tracking-[0.22em] text-[#e24433] uppercase">
                Case Study · {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Back to projects"
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#f5efe2]/25 bg-[#0c152d] px-4 py-2 text-xs font-semibold tracking-[0.16em] text-[#f5efe2] uppercase transition-colors hover:border-[#e24433] hover:bg-[#e24433] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e24433]"
            >
              <ArrowLeft className="size-4" />
              <span>Back</span>
            </button>
          </div>

          <h2
            className="mt-6 text-4xl leading-[0.98] tracking-wide text-[#f5efe2] uppercase sm:text-6xl"
            style={{ fontFamily: "var(--font-condensed)" }}
          >
            {project.name}
          </h2>

          <p
            className="mt-4 max-w-2xl text-lg leading-relaxed text-[#dfd6c5] sm:text-xl"
            style={{ fontFamily: "var(--font-serif-editorial)" }}
          >
            {project.blurb}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#e24433] px-5 py-2.5 text-xs font-bold tracking-[0.16em] text-[#f5efe2] uppercase transition-colors hover:bg-[#c83525]"
              >
                <span>Open live project</span>
                <ArrowUpRight className="size-4" />
              </a>
            ) : null}
            {project.repo ? (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#f5efe2]/30 px-5 py-2.5 text-xs font-bold tracking-[0.16em] text-[#f5efe2] uppercase transition-colors hover:border-[#f5efe2] hover:bg-[#f5efe2]/10"
              >
                <Github className="size-4" />
                <span>View repository</span>
              </a>
            ) : null}
          </div>
        </header>

        {/* Cream Editorial Body */}
        <div
          className="bg-[#f5efe2] px-6 py-10 text-[#121826] sm:px-12 sm:py-14"
          style={{ fontFamily: "var(--font-serif-editorial)" }}
        >
          {/* Full Screenshot Frame */}
          <figure className="overflow-hidden rounded-xl border border-[#121826]/20 bg-[#060b18] shadow-[10px_12px_0_rgba(18,24,38,0.12)]">
            <img
              src={project.image}
              alt={`${project.name} application interface`}
              className="w-full object-contain"
            />
          </figure>

          <div className="mt-10 grid gap-8 border-t border-[#121826]/15 pt-8 md:grid-cols-3">
            <div className="md:col-span-2">
              <p className="font-sans text-xs font-bold tracking-[0.2em] text-[#dc3c2c] uppercase">
                Overview &amp; Implementation
              </p>
              <p className="mt-3 text-lg leading-8 text-[#1e2433]">{project.blurb}</p>
              <p className="mt-4 text-base leading-7 text-[#374151]">
                Built and deployed cleanly using {project.tech.join(", ")} with live production
                hosting and public source availability.
              </p>
            </div>

            <div>
              <p className="font-sans text-xs font-bold tracking-[0.2em] text-[#dc3c2c] uppercase">
                Stack &amp; Tools
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-[#121826]/25 bg-[#ebe3d2] px-3 py-1 font-sans text-xs font-semibold text-[#121826]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-[#121826]/15 pt-8">
            <div className="flex items-center gap-2 font-sans text-xs font-bold tracking-[0.2em] text-[#dc3c2c] uppercase">
              <BarChart3 className="size-4" />
              <span>{DATA_PROJECTS.name}</span>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {DATA_PROJECTS.items.map((item) => (
                <div
                  key={item.title}
                  className="rounded-lg border border-[#121826]/15 bg-[#efe7d6] p-4"
                >
                  <p className="font-sans text-sm font-bold text-[#121826]">{item.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">{item.detail}</p>
                  <p className="mt-2 font-sans text-xs font-semibold text-[#dc3c2c]">{item.year}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom back action so users can always return to the projects list */}
          <div className="mt-12 flex justify-center border-t border-[#121826]/15 pt-8">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full bg-[#121826] px-6 py-2.5 font-sans text-xs font-bold tracking-[0.18em] text-[#f5efe2] uppercase transition-colors hover:bg-[#dc3c2c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dc3c2c]"
            >
              <ArrowLeft className="size-4" />
              <span>Back to projects</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Projects() {
  const [caseStudy, setCaseStudy] = useState<{
    project: Project;
    index: number;
  } | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [inView, setInView] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(motionMq.matches);
    sync();
    motionMq.addEventListener("change", sync);
    return () => motionMq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const closeOverlays = useCallback(() => {
    setCaseStudy(null);
    const el = restoreFocusRef.current;
    restoreFocusRef.current = null;
    if (el && typeof el.focus === "function") {
      window.requestAnimationFrame(() => el.focus());
    }
  }, []);

  const openCaseStudy = useCallback(
    (project: Project, index: number) => {
      if (caseStudy) return;
      restoreFocusRef.current = document.activeElement as HTMLElement | null;
      setCaseStudy({ project, index });
    },
    [caseStudy],
  );

  useEffect(() => {
    if (!caseStudy) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeOverlays();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [caseStudy, closeOverlays]);

  useEffect(() => {
    if (caseStudy) {
      window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    }
  }, [caseStudy]);

  const applyTilt = (e: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--rx", `${(-py * 5).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(px * 7).toFixed(2)}deg`);
  };

  const resetTilt = (e: MouseEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-label="Projects"
      className="relative z-10 w-full overflow-hidden border-y border-border bg-surface"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 min-[900px]:pl-[152px] sm:py-24">
        <div className="mx-auto w-full max-w-6xl">
          <div
            className={
              inView
                ? "animate-[project-card-in_0.7s_cubic-bezier(0.22,1,0.36,1)_both]"
                : "opacity-0 translate-y-8"
            }
          >
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-7 bg-primary" />
              <span className="text-xs font-bold tracking-[0.22em] text-primary-glow uppercase">
                Selected Work · {PROJECTS.length} Builds
              </span>
            </div>
          </div>
          <h2
            className={`mt-4 text-4xl tracking-wide text-foreground uppercase sm:text-6xl ${
              inView
                ? "animate-[project-card-in_0.7s_cubic-bezier(0.22,1,0.36,1)_both]"
                : "opacity-0 translate-y-8"
            }`}
            style={{
              fontFamily: "var(--font-condensed)",
              animationDelay: "90ms",
            }}
          >
            Production Projects
          </h2>
          <p
            className={`mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg ${
              inView
                ? "animate-[project-card-in_0.7s_cubic-bezier(0.22,1,0.36,1)_both]"
                : "opacity-0 translate-y-8"
            }`}
            style={{
              fontFamily: "var(--font-serif-editorial)",
              animationDelay: "180ms",
            }}
          >
            Real full-stack web and AI systems built and shipped. Select any project to open its
            case study.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {PROJECTS.map((proj, idx) => (
              <div
                key={proj.name}
                className={
                  inView
                    ? "animate-[project-card-in_0.7s_cubic-bezier(0.22,1,0.36,1)_both]"
                    : "opacity-0 translate-y-8"
                }
                style={{ animationDelay: `${idx * 110}ms` }}
              >
                <article
                  onMouseMove={applyTilt}
                  onMouseLeave={resetTilt}
                  className="group glass-panel relative flex h-full flex-col overflow-hidden rounded-3xl shadow-[var(--shadow-elegant)] transition-[border-color,box-shadow] duration-500 hover:border-primary/50 hover:shadow-[0_28px_60px_-28px_color-mix(in_oklab,var(--primary)_35%,transparent)]"
                  style={{
                    transform:
                      "perspective(1100px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
                    transition:
                      "transform 0.45s cubic-bezier(0.22,1,0.36,1), border-color 0.5s ease, box-shadow 0.5s ease",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => openCaseStudy(proj, idx)}
                    className="group/img relative block aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-border bg-[#050914] text-left focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <img
                      src={proj.image}
                      alt={`${proj.name} screenshot`}
                      loading="lazy"
                      className="size-full object-cover object-top transition-transform duration-700 ease-out group-hover/img:scale-[1.05]"
                    />
                    <span className="absolute right-4 top-4 rounded-full bg-[#060b18]/80 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[#f5efe2] uppercase backdrop-blur-sm">
                      {String(idx + 1).padStart(2, "0")} /{" "}
                      {String(PROJECTS.length).padStart(2, "0")}
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col p-6">
                    <h3
                      className="text-2xl tracking-wide text-foreground uppercase sm:text-3xl"
                      style={{ fontFamily: "var(--font-condensed)" }}
                    >
                      {proj.name}
                    </h3>
                    <p
                      className="mt-2 flex-1 text-base leading-relaxed text-muted-foreground"
                      style={{ fontFamily: "var(--font-serif-editorial)" }}
                    >
                      {proj.blurb}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {proj.tech.map((t) => (
                        <span
                          key={t}
                          className="rounded-lg border border-border bg-surface-2/70 px-3 py-1 text-xs font-medium text-muted-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => openCaseStudy(proj, idx)}
                        className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-bold tracking-[0.16em] text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                      >
                        Details <ArrowUpRight className="size-4" />
                      </button>
                      {proj.live ? (
                        <a
                          href={proj.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-border bg-surface/70 px-5 py-2 text-xs font-bold tracking-[0.16em] text-foreground uppercase transition-colors hover:bg-surface-2"
                        >
                          <ArrowUpRight className="size-4" />
                          Demo
                        </a>
                      ) : null}
                      {proj.repo ? (
                        <a
                          href={proj.repo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-border bg-surface/70 px-5 py-2 text-xs font-bold tracking-[0.16em] text-foreground uppercase transition-colors hover:bg-surface-2"
                        >
                          <Github className="size-4" />
                          Code
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full Case Study Page Overlay (Dark Navy Header + Cream Editorial Body) */}
      {caseStudy ? (
        <CaseStudyModal
          project={caseStudy.project}
          index={caseStudy.index}
          total={PROJECTS.length}
          onClose={closeOverlays}
          closeButtonRef={closeButtonRef}
        />
      ) : null}
    </section>
  );
}

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Github,
  X,
} from "lucide-react";
import { DATA_PROJECTS, PROJECTS, type Project } from "@/data/portfolio";

function CaseStudyModal({
  project,
  index,
  total,
  onClose,
  onNavigate,
  closeButtonRef,
}: {
  project: Project;
  index: number;
  total: number;
  onClose: () => void;
  onNavigate: (delta: number) => void;
  closeButtonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const pad = (n: number) => String(n).padStart(2, "0");

  const actions = (
    <>
      {project.live ? (
        <a
          href={project.live}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-magnetic btn-shine btn-arrow-slide inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#e24433] px-5 py-2.5 text-xs font-bold tracking-[0.16em] text-[#f5efe2] uppercase transition-colors hover:bg-[#c83525] sm:flex-none"
        >
          <span className="whitespace-nowrap">
            <span className="hidden sm:inline">Open </span>Live project
          </span>
          <ArrowUpRight className="btn-arrow-icon size-4" />
        </a>
      ) : null}
      {project.repo ? (
        <a
          href={project.repo}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[#f5efe2]/30 px-5 py-2.5 text-xs font-bold tracking-[0.16em] text-[#f5efe2] uppercase transition-colors hover:border-[#f5efe2] hover:bg-[#f5efe2]/10 sm:flex-none"
        >
          <Github className="size-4" />
          <span>Repository</span>
        </a>
      ) : null}
    </>
  );

  const navBtn =
    "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#f5efe2]/20 bg-[#0c152d] text-[#f5efe2] transition-colors hover:border-[#e24433] hover:bg-[#e24433] disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e24433]";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} case study`}
      onClick={onClose}
      className="fixed inset-0 z-[120] flex items-stretch justify-center bg-[#030712]/85 backdrop-blur-md sm:items-center sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-case-study-panel="true"
        className="relative flex h-[100dvh] w-full max-w-6xl flex-col overflow-hidden bg-[#060b18] text-[#f5efe2] shadow-2xl animate-in fade-in zoom-in-95 duration-300 motion-reduce:animate-none sm:h-auto sm:max-h-[calc(100dvh-3rem)] sm:rounded-2xl sm:border sm:border-white/10 lg:h-[min(760px,calc(100dvh-3rem))]"
      >
        {/* Top bar: Back · prev / counter / next · Close — always visible */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-3 py-3 sm:px-6">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Back to projects"
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[#f5efe2]/25 bg-[#0c152d] px-3.5 py-1.5 text-xs font-semibold tracking-[0.14em] text-[#f5efe2] uppercase transition-colors hover:border-[#e24433] hover:bg-[#e24433] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e24433] sm:px-4"
          >
            <ArrowLeft className="size-4" />
            <span>Back</span>
            <span className="hidden sm:inline">to projects</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              disabled={index === 0}
              aria-label="Previous project"
              className={navBtn}
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="min-w-[56px] text-center text-xs font-semibold tracking-[0.18em] text-[#e24433] tabular-nums">
              {pad(index + 1)} / {pad(total)}
            </span>
            <button
              type="button"
              onClick={() => onNavigate(1)}
              disabled={index === total - 1}
              aria-label="Next project"
              className={navBtn}
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <button type="button" onClick={onClose} aria-label="Close case study" className={navBtn}>
            <X className="size-4" />
          </button>
        </div>

        {/* Body: stacked & scrollable on phones/tablets, split one-screen layout on laptops */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain lg:overflow-hidden">
          <div
            key={project.name}
            className="grid lg:h-full lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
          >
            {/* Screenshot on cream canvas */}
            <figure className="relative flex items-center justify-center bg-[#f5efe2] p-4 sm:p-6 lg:order-2 lg:p-0">
              <div className="flex w-full items-center justify-center lg:absolute lg:inset-8 lg:w-auto">
                <img
                  src={project.image}
                  alt={`${project.name} application interface`}
                  className="block max-h-[34vh] w-auto max-w-full rounded-lg border border-[#121826]/20 object-contain shadow-[8px_10px_0_rgba(18,24,38,0.12)] sm:max-h-[42vh] lg:max-h-full"
                />
              </div>
            </figure>

            {/* Project information */}
            <div className="flex flex-col px-5 py-6 sm:px-8 sm:py-8 lg:order-1 lg:min-h-0 lg:overflow-y-auto lg:px-10 lg:py-10">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-8 bg-[#e24433]" />
                <span className="text-[11px] font-semibold tracking-[0.22em] text-[#e24433] uppercase">
                  Case study · {pad(index + 1)}
                </span>
              </div>

              <h2
                className="mt-4 text-[2rem] leading-[1] tracking-wide text-[#f5efe2] uppercase sm:text-5xl lg:text-[3.25rem]"
                style={{ fontFamily: "var(--font-condensed)" }}
              >
                {project.name}
              </h2>

              <p
                className="mt-4 text-base leading-relaxed text-[#dfd6c5] sm:text-lg"
                style={{ fontFamily: "var(--font-serif-editorial)" }}
              >
                {project.blurb}
              </p>

              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="text-[11px] font-bold tracking-[0.2em] text-[#e24433] uppercase">
                  Stack &amp; tools
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-[#f5efe2]/20 bg-[#0c152d] px-2.5 py-1 text-xs font-semibold text-[#f5efe2]/90"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Laptop: actions pinned to the bottom of the info column */}
              <div className="mt-auto hidden flex-wrap gap-3 pt-8 lg:flex">{actions}</div>
            </div>
          </div>
        </div>

        {/* Phone / tablet: actions fixed at the bottom of the panel, no scrolling needed */}
        <div className="flex shrink-0 gap-3 border-t border-white/10 bg-[#060b18] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 lg:hidden">
          {actions}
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
  const [mounted, setMounted] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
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

  const navigateCaseStudy = useCallback((delta: number) => {
    setCaseStudy((prev) => {
      if (!prev) return prev;
      const next = prev.index + delta;
      const project = PROJECTS[next];
      if (!project) return prev;
      return { project, index: next };
    });
  }, []);

  useEffect(() => {
    if (!caseStudy) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeOverlays();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        navigateCaseStudy(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        navigateCaseStudy(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [caseStudy, closeOverlays, navigateCaseStudy]);

  const isCaseStudyOpen = caseStudy !== null;
  useEffect(() => {
    if (isCaseStudyOpen) {
      window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    }
  }, [isCaseStudyOpen]);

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
                        className="btn-magnetic btn-shine btn-arrow-slide inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-bold tracking-[0.16em] text-primary-foreground uppercase transition-colors hover:bg-primary/90"
                      >
                        Details <ArrowUpRight className="btn-arrow-icon size-4" />
                      </button>
                      {proj.live ? (
                        <a
                          href={proj.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-magnetic btn-arrow-slide inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-border bg-surface/70 px-5 py-2 text-xs font-bold tracking-[0.16em] text-foreground uppercase transition-colors hover:bg-surface-2"
                        >
                          <ArrowUpRight className="btn-arrow-icon size-4" />
                          Demo
                        </a>
                      ) : null}
                      {proj.repo ? (
                        <a
                          href={proj.repo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-magnetic inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-border bg-surface/70 px-5 py-2 text-xs font-bold tracking-[0.16em] text-foreground uppercase transition-colors hover:bg-surface-2"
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

          {/* Data analytics & ML work (shown once here instead of inside every case study) */}
          <div className="mt-12 rounded-3xl border border-border bg-surface-2/40 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-primary-glow uppercase">
              <BarChart3 className="size-4" />
              <span>{DATA_PROJECTS.name}</span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {DATA_PROJECTS.items.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border bg-surface/70 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-display text-base font-semibold text-foreground">
                      {item.title}
                    </p>
                    <span className="shrink-0 text-xs font-semibold text-primary-glow tabular-nums">
                      {item.year}
                    </span>
                  </div>
                  <p
                    className="mt-2 text-sm leading-relaxed text-muted-foreground"
                    style={{ fontFamily: "var(--font-serif-editorial)" }}
                  >
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Full Case Study Page Overlay (portaled above navbar & rail) */}
      {mounted && caseStudy
        ? createPortal(
            <CaseStudyModal
              project={caseStudy.project}
              index={caseStudy.index}
              total={PROJECTS.length}
              onClose={closeOverlays}
              onNavigate={navigateCaseStudy}
              closeButtonRef={closeButtonRef}
            />,
            document.body,
          )
        : null}
    </section>
  );
}

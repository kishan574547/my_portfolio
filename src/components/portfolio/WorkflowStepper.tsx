import { useEffect, useRef, useState } from "react";
import { PORTFOLIO_SECTIONS, WORKFLOW_STEPS, useScrollState } from "./ScrollContext";

export function WorkflowStepper() {
  const {
    activeSectionIndex,
    activeStepIndex,
    lineProgress,
    markerProgress,
    isOnDarkSection,
    scrollToSection,
  } = useScrollState();

  const prevStepRef = useRef(activeStepIndex);
  const [pulseStep, setPulseStep] = useState<number | null>(null);

  useEffect(() => {
    if (prevStepRef.current === activeStepIndex) return undefined;
    prevStepRef.current = activeStepIndex;
    setPulseStep(activeStepIndex);
    const t = window.setTimeout(() => setPulseStep(null), 600);
    return () => window.clearTimeout(t);
  }, [activeStepIndex]);

  const currentSection = PORTFOLIO_SECTIONS[activeSectionIndex] ?? PORTFOLIO_SECTIONS[0]!;
  const counterLabel = `${activeSectionIndex + 1}/${PORTFOLIO_SECTIONS.length} · ${currentSection.label}`;

  return (
    <>
      {/* Desktop (>= 900px wide and >= 600px tall): borderless full-height vertical stepper in the left margin */}
      <nav
        aria-label="Workflow scroll progress"
        data-workflow-stepper="desktop"
        data-dark-surface={isOnDarkSection ? "true" : "false"}
        className="fixed bottom-10 left-12 top-[110px] z-40 hidden select-none [@media(min-width:900px)_and_(min-height:600px)]:block"
      >
        <div className="relative flex h-full flex-col justify-between">
          {/* One continuous thin line from the centre of the first dot to the centre of the last dot */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-2.5 bottom-2.5 left-[3px] w-px -translate-x-1/2 ${
              isOnDarkSection ? "bg-slate-400/20" : "bg-foreground/10"
            }`}
          >
            {/* Fill that grows with page scroll, reaching each dot as its step's first section enters view */}
            <div
              className="h-full w-full origin-top bg-primary transition-transform duration-150 ease-out motion-reduce:transition-none"
              style={{ transform: `scaleY(${lineProgress})` }}
            />
          </div>

          {/* Smooth travelling marker dot moving along the line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 bottom-2.5 left-[3px]"
          >
            <div
              className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-glow transition-[top] duration-150 ease-out motion-reduce:transition-none"
              style={{
                top: `${(markerProgress * 100).toFixed(2)}%`,
                boxShadow: "0 0 8px 1px color-mix(in oklab, var(--primary-glow) 65%, transparent)",
              }}
            />
          </div>

          {WORKFLOW_STEPS.map((step, idx) => {
            const isActive = idx === activeStepIndex;
            const isPassed = idx < activeStepIndex;
            const isPulsing = pulseStep === idx;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => scrollToSection(step.targetSectionId)}
                aria-label={`Jump to ${step.label} section`}
                aria-current={isActive ? "step" : undefined}
                className="group relative flex h-5 cursor-pointer items-center gap-2.5 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="relative z-10 flex size-1.5 shrink-0 items-center justify-center">
                  <span
                    className={`block shrink-0 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                      isPulsing ? "stepper-dot-pulse" : ""
                    } ${
                      isActive
                        ? "size-2 bg-primary-glow ring-[3px] ring-primary/25"
                        : isPassed
                          ? "size-1 bg-primary"
                          : isOnDarkSection
                            ? "size-1 bg-slate-400/50 group-hover:scale-125 group-hover:bg-slate-200"
                            : "size-1 bg-muted-foreground/45 group-hover:scale-125 group-hover:bg-foreground/75"
                    }`}
                  />
                </span>

                <span
                  className={`inline-block font-display text-[10px] font-medium tracking-[0.12em] uppercase transition-all duration-300 motion-reduce:transition-none max-[900px]:hidden [@media(max-height:600px)]:hidden ${
                    isActive
                      ? isOnDarkSection
                        ? "translate-x-1.5 text-slate-50 opacity-100"
                        : "translate-x-1.5 text-foreground opacity-100"
                      : isPassed
                        ? isOnDarkSection
                          ? "text-slate-300/75 opacity-75 group-hover:opacity-100"
                          : "text-foreground/75 opacity-75 group-hover:opacity-100"
                        : isOnDarkSection
                          ? "text-slate-400 opacity-50 group-hover:text-slate-200 group-hover:opacity-90"
                          : "text-muted-foreground opacity-55 group-hover:text-foreground group-hover:opacity-95"
                  }`}
                >
                  {step.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Counter below the Action step, aligned with the labels ("1/7 · Home") */}
        <p
          aria-live="polite"
          className={`absolute top-full left-4 mt-2.5 whitespace-nowrap font-sans text-[10px] font-medium tracking-[0.1em] tabular-nums transition-colors duration-300 max-[900px]:hidden [@media(max-height:600px)]:hidden ${
            isOnDarkSection ? "text-slate-300/80" : "text-muted-foreground"
          }`}
        >
          {counterLabel}
        </p>
      </nav>

      {/* Mobile / Narrow (< 900px): thin scroll progress line with step dots right under the fixed header */}
      <nav
        aria-label="Mobile workflow scroll progress"
        data-workflow-stepper="mobile"
        className="fixed inset-x-0 top-24 z-40 border-b border-border/50 bg-background/85 backdrop-blur-md min-[900px]:hidden"
      >
        <div className="mx-auto flex h-8 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <div className="relative flex flex-1 items-center">
            {/* Horizontal track */}
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full w-full origin-left bg-primary transition-transform duration-150 ease-out motion-reduce:transition-none"
                style={{ transform: `scaleX(${lineProgress})` }}
              />
            </div>

            {/* Five interactive dots spread evenly at 0%, 25%, 50%, 75%, 100% */}
            {WORKFLOW_STEPS.map((step, idx) => {
              const isActive = idx === activeStepIndex;
              const isPassed = idx < activeStepIndex;
              const isPulsing = pulseStep === idx;
              const leftPct = idx * 25;

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => scrollToSection(step.targetSectionId)}
                  aria-label={`Jump to ${step.label} section`}
                  aria-current={isActive ? "step" : undefined}
                  title={step.label}
                  style={{ left: `${leftPct}%` }}
                  className="absolute top-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span
                    className={`rounded-full transition-all duration-300 motion-reduce:transition-none ${
                      isPulsing ? "stepper-dot-pulse" : ""
                    } ${
                      isActive
                        ? "size-2.5 bg-primary-glow ring-2 ring-primary/35"
                        : isPassed
                          ? "size-1.5 bg-primary"
                          : "size-1.5 bg-muted-foreground/60"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <span
            aria-live="polite"
            className="shrink-0 font-sans text-[10px] font-semibold tracking-wider text-muted-foreground tabular-nums"
          >
            {activeSectionIndex + 1}/{PORTFOLIO_SECTIONS.length} · {currentSection.label}
          </span>
        </div>
      </nav>
    </>
  );
}

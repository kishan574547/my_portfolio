import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface SectionDefinition {
  id: string;
  label: string;
  stepIndex: number; // 0: User, 1: AI, 2: Agent, 3: Tool, 4: Action
}

export interface StepDefinition {
  id: string;
  label: string;
  targetSectionId: string;
}

export const PORTFOLIO_SECTIONS: readonly SectionDefinition[] = [
  { id: "home", label: "Home", stepIndex: 0 },
  { id: "about", label: "About", stepIndex: 1 },
  { id: "stack", label: "Stack", stepIndex: 2 },
  { id: "featured", label: "RedoraAI", stepIndex: 3 },
  { id: "projects", label: "Projects", stepIndex: 3 },
  { id: "certifications", label: "Certifications", stepIndex: 4 },
  { id: "contact", label: "Contact", stepIndex: 4 },
] as const;

export const WORKFLOW_STEPS: readonly StepDefinition[] = [
  { id: "user", label: "User", targetSectionId: "home" },
  { id: "ai", label: "AI", targetSectionId: "about" },
  { id: "tool", label: "Tool", targetSectionId: "stack" },
  { id: "agent", label: "Agent", targetSectionId: "featured" },
  { id: "action", label: "Action", targetSectionId: "certifications" },
] as const;

export interface ScrollStateValue {
  activeSectionIndex: number;
  activeStepIndex: number;
  lineProgress: number; // 0..1 piecewise across the 5 workflow steps
  markerProgress: number; // 0..1 with brief magnetic dwell at dots (0, 0.25, 0.5, 0.75, 1)
  isOnDarkSection: boolean;
  isScrolled: boolean;
  scrollToSection: (id: string) => void;
}

const DEFAULT_SCROLL_STATE: ScrollStateValue = {
  activeSectionIndex: 0,
  activeStepIndex: 0,
  lineProgress: 0,
  markerProgress: 0,
  isOnDarkSection: false,
  isScrolled: false,
  scrollToSection: () => {},
};

const ScrollStateContext = createContext<ScrollStateValue>(DEFAULT_SCROLL_STATE);

function computeDwellMarker(raw: number): number {
  const dots = [0, 0.25, 0.5, 0.75, 1];
  const radius = 0.028;
  for (const d of dots) {
    const diff = raw - d;
    const absD = Math.abs(diff);
    if (absD < radius) {
      const t = absD / radius;
      const pulled = d + Math.sign(diff) * radius * (t * t * t);
      return Math.max(0, Math.min(1, pulled));
    }
  }
  return Math.max(0, Math.min(1, raw));
}

export function ScrollStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<ScrollStateValue, "scrollToSection">>({
    activeSectionIndex: 0,
    activeStepIndex: 0,
    lineProgress: 0,
    markerProgress: 0,
    isOnDarkSection: false,
    isScrolled: false,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const sy = window.scrollY;
      const vh = Math.max(320, window.innerHeight);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const probeY = sy + vh * 0.4;
      // Section headings sit ~96px below each section's top edge (py-20/pt-28 + eyebrow),
      // so activate a section only once its heading reaches the probe line — keeps the
      // left workflow stepper in sync with the visible dashboard headings.
      const HEADING_OFFSET = 96;

      const secEls = PORTFOLIO_SECTIONS.map((s) => document.getElementById(s.id));
      let activeIdx = 0;
      for (let i = 0; i < secEls.length; i++) {
        const el = secEls[i];
        if (!el) continue;
        const absTop = el.getBoundingClientRect().top + sy;
        if (absTop + HEADING_OFFSET <= probeY) {
          activeIdx = i;
        }
      }

      // If near the bottom of the page, activate last section
      if (maxScroll > 120 && sy >= maxScroll - 24) {
        activeIdx = PORTFOLIO_SECTIONS.length - 1;
      }

      const activeDef = PORTFOLIO_SECTIONS[activeIdx] ?? PORTFOLIO_SECTIONS[0]!;
      const stepIdx = activeDef.stepIndex;

      // Measure scroll offsets for the 5 step start anchors so line grows monotonically & aligns at each dot
      const stepYTargets = WORKFLOW_STEPS.map((st, idx) => {
        if (idx === 0) return 0;
        const el = document.getElementById(st.targetSectionId);
        return el
          ? Math.min(
              maxScroll,
              Math.max(0, el.getBoundingClientRect().top + sy + HEADING_OFFSET - vh * 0.28),
            )
          : (idx / 4) * maxScroll;
      });

      let lineProgress = 0;
      if (sy >= (stepYTargets[4] ?? maxScroll)) {
        lineProgress = 1;
      } else {
        for (let i = 0; i < 4; i++) {
          const y0 = stepYTargets[i] ?? 0;
          const y1 = Math.max(y0 + 1, stepYTargets[i + 1] ?? maxScroll);
          if (sy >= y0 && sy <= y1) {
            const frac = (sy - y0) / (y1 - y0);
            lineProgress = i * 0.25 + frac * 0.25;
            break;
          }
        }
      }
      lineProgress = Math.max(0, Math.min(1, lineProgress));

      const markerProgress = computeDwellMarker(lineProgress);
      const isLightMode = document.documentElement.getAttribute("data-theme") === "light";
      // Certifications is always black; Projects follows the theme background
      const isOnDarkSection =
        activeDef.id === "certifications" || (!isLightMode && activeDef.id === "projects");

      setState((prev) => {
        if (
          prev.activeSectionIndex === activeIdx &&
          prev.activeStepIndex === stepIdx &&
          Math.abs(prev.lineProgress - lineProgress) < 0.002 &&
          Math.abs(prev.markerProgress - markerProgress) < 0.002 &&
          prev.isOnDarkSection === isOnDarkSection &&
          prev.isScrolled === sy > 24
        ) {
          return prev;
        }
        return {
          activeSectionIndex: activeIdx,
          activeStepIndex: stepIdx,
          lineProgress,
          markerProgress,
          isOnDarkSection,
          isScrolled: sy > 24,
        };
      });
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("color-mode-changed", schedule);

    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("color-mode-changed", schedule);
      ro.disconnect();
    };
  }, []);

  const scrollToSection = (id: string) => {
    const cleanId = id.replace(/^#/, "");
    const target = document.getElementById(cleanId);
    if (!target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <ScrollStateContext.Provider value={{ ...state, scrollToSection }}>
      {children}
    </ScrollStateContext.Provider>
  );
}

export function useScrollState() {
  return useContext(ScrollStateContext);
}

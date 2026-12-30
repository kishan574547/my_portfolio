import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { Award, FolderGit2, Home, Layers, Mail, Sparkles, User } from "lucide-react";
import { PORTFOLIO_SECTIONS, WORKFLOW_STEPS, useScrollState } from "./ScrollContext";

const SECTION_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  home: Home,
  about: User,
  stack: Layers,
  featured: Sparkles,
  projects: FolderGit2,
  certifications: Award,
  contact: Mail,
};

const BASE_TILE_PX = 38;
const MAX_TILE_ADD_PX = 28; // 38px -> 66px physical tile expansion on hover
const BASE_ICON_PX = 17;
const MAX_ICON_ADD_PX = 9; // 17px -> 26px icon scaling inside tile
const DOCK_SPREAD_SLOTS = 2.25; // smooth cosine falloff across neighboring tiles

export function IconRail() {
  const { activeSectionIndex, activeStepIndex, lineProgress, isOnDarkSection, scrollToSection } =
    useScrollState();

  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [canHover, setCanHover] = useState(false);

  const iconsColRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const iconWrapRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const glowRef = useRef<HTMLDivElement>(null);

  const targetSlotRef = useRef<number | null>(null);
  const weightsRef = useRef<number[]>(PORTFOLIO_SECTIONS.map(() => 0));
  const velocitiesRef = useRef<number[]>(PORTFOLIO_SECTIONS.map(() => 0));
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const darkSurfaceRef = useRef<boolean>(false);
  const activeIdxRef = useRef<number>(activeSectionIndex);

  const darkSurface = isDarkTheme || isOnDarkSection;
  darkSurfaceRef.current = darkSurface;
  activeIdxRef.current = activeSectionIndex;

  const applyTileStyles = useCallback((weights: number[]) => {
    const isDark = darkSurfaceRef.current;
    const activeIdx = activeIdxRef.current;

    for (let i = 0; i < PORTFOLIO_SECTIONS.length; i++) {
      const btn = btnRefs.current[i];
      const iconWrap = iconWrapRefs.current[i];
      if (!btn || !iconWrap) continue;

      const w = Math.max(0, weights[i] ?? 0);
      const tilePx = BASE_TILE_PX + w * MAX_TILE_ADD_PX;
      const iconScale = (BASE_ICON_PX + w * MAX_ICON_ADD_PX) / BASE_ICON_PX;
      const radiusPx = 13 + Math.min(1, w) * 5; // 13px -> 18px soft squircle

      btn.style.width = `${tilePx.toFixed(2)}px`;
      btn.style.height = `${tilePx.toFixed(2)}px`;
      btn.style.borderRadius = `${radiusPx.toFixed(1)}px`;

      iconWrap.style.transform = w > 0.004 ? `scale(${iconScale.toFixed(3)})` : "scale(1)";

      const isActive = i === activeIdx;
      const elev = Math.min(1, w);
      if (isActive) {
        btn.style.backgroundColor = "";
        btn.style.borderColor = "";
        btn.style.boxShadow =
          elev > 0.02
            ? `0 ${(10 * elev).toFixed(1)}px ${(22 * elev).toFixed(
                1,
              )}px -6px color-mix(in oklab, var(--primary) ${Math.round(28 + elev * 22)}%, transparent)`
            : "";
      } else if (isDark) {
        btn.style.backgroundColor = `rgba(255, 255, 255, ${(0.05 + elev * 0.075).toFixed(3)})`;
        btn.style.borderColor = `rgba(255, 255, 255, ${(0.075 + elev * 0.115).toFixed(3)})`;
        btn.style.boxShadow = `0 ${(2 + 9 * elev).toFixed(1)}px ${(6 + 18 * elev).toFixed(
          1,
        )}px -4px rgba(0, 0, 0, ${(0.28 + 0.28 * elev).toFixed(3)})`;
      } else {
        btn.style.backgroundColor = `rgba(255, 255, 255, ${(0.88 + elev * 0.12).toFixed(3)})`;
        btn.style.borderColor = `rgba(15, 23, 42, ${(0.07 + elev * 0.05).toFixed(3)})`;
        btn.style.boxShadow = `0 ${(2 + 8 * elev).toFixed(1)}px ${(5 + 16 * elev).toFixed(
          1,
        )}px -3px rgba(15, 23, 42, ${(0.07 + 0.12 * elev).toFixed(3)})`;
      }
    }
  }, []);

  const resetAllTilesImmediate = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    targetSlotRef.current = null;
    for (let i = 0; i < weightsRef.current.length; i++) {
      weightsRef.current[i] = 0;
      velocitiesRef.current[i] = 0;
      const iconWrap = iconWrapRefs.current[i];
      if (iconWrap) {
        iconWrap.style.transform = "";
      }
    }
    applyTileStyles(weightsRef.current);
    if (glowRef.current) {
      glowRef.current.style.opacity = "0";
    }
  }, [applyTileStyles]);

  const startSpringLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(2.0, Math.max(0.5, (now - lastTimeRef.current) / 16.667));
      lastTimeRef.current = now;

      const slot = targetSlotRef.current;
      const weights = weightsRef.current;
      const velocities = velocitiesRef.current;
      let stillMoving = false;

      // Plush, responsive spring without wobble
      const stiffness = 0.25;
      const damping = Math.pow(0.62, dt);

      for (let i = 0; i < PORTFOLIO_SECTIONS.length; i++) {
        let target = 0;
        if (slot !== null) {
          const dist = Math.abs(i - slot);
          if (dist < DOCK_SPREAD_SLOTS) {
            target = 0.5 * (1 + Math.cos((Math.PI * dist) / DOCK_SPREAD_SLOTS));
          }
        }

        const curr = weights[i] ?? 0;
        const vel = ((velocities[i] ?? 0) + (target - curr) * stiffness * dt) * damping;
        let next = curr + vel * dt;

        if (Math.abs(target - next) < 0.002 && Math.abs(vel) < 0.002) {
          next = target;
          velocities[i] = 0;
        } else {
          velocities[i] = vel;
          stillMoving = true;
        }
        weights[i] = Math.max(0, next);
      }

      applyTileStyles(weights);

      if (stillMoving || slot !== null) {
        if (!stillMoving) {
          rafRef.current = null;
          return;
        }
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [applyTileStyles]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");

    const syncPrefs = () => {
      const rm = motionMq.matches;
      setReducedMotion(rm);
      setCanHover(fineMq.matches);
      if (rm) resetAllTilesImmediate();
    };

    const syncTheme = () => {
      setIsDarkTheme(document.documentElement.getAttribute("data-theme") === "dark");
    };

    syncPrefs();
    syncTheme();
    motionMq.addEventListener("change", syncPrefs);
    fineMq.addEventListener("change", syncPrefs);
    window.addEventListener("color-mode-changed", syncTheme);

    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      motionMq.removeEventListener("change", syncPrefs);
      fineMq.removeEventListener("change", syncPrefs);
      window.removeEventListener("color-mode-changed", syncTheme);
      obs.disconnect();
    };
  }, [resetAllTilesImmediate]);

  // Refresh dynamic inline shadow/tint if theme or active section changes mid-hover
  useEffect(() => {
    if (!reducedMotion) {
      applyTileStyles(weightsRef.current);
    }
  }, [activeSectionIndex, darkSurface, reducedMotion, applyTileStyles]);

  const updatePointerTarget = (clientY: number) => {
    const col = iconsColRef.current;
    if (!col) return;
    const rect = col.getBoundingClientRect();
    if (rect.height <= 0) return;

    const n = PORTFOLIO_SECTIONS.length;
    const relY = Math.max(0, Math.min(rect.height, clientY - rect.top));
    const u = relY / rect.height;
    const slot = Math.max(0, Math.min(n - 1, u * n - 0.5));
    targetSlotRef.current = slot;

    if (glowRef.current) {
      glowRef.current.style.opacity = "1";
      glowRef.current.style.transform = `translate3d(0, ${(relY - 28).toFixed(1)}px, 0)`;
    }

    startSpringLoop();
  };

  const onRailPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canHover || reducedMotion || e.pointerType !== "mouse") return;
    updatePointerTarget(e.clientY);
  };

  const onRailPointerLeave = () => {
    targetSlotRef.current = null;
    if (glowRef.current) {
      glowRef.current.style.opacity = "0";
    }
    if (!reducedMotion) {
      startSpringLoop();
    }
  };

  const onButtonKeyFocus = (idx: number, e: React.FocusEvent<HTMLButtonElement>) => {
    if (reducedMotion) return;
    if (e.currentTarget.matches(":focus-visible")) {
      targetSlotRef.current = idx;
      startSpringLoop();
    }
  };

  const onButtonBlur = () => {
    if (targetSlotRef.current !== null) {
      targetSlotRef.current = null;
      if (!reducedMotion) startSpringLoop();
    }
  };

  const currentSection = PORTFOLIO_SECTIONS[activeSectionIndex] ?? PORTFOLIO_SECTIONS[0]!;

  return (
    <>
      {/* Desktop (>= 900px): Single unified left Icon Rail with macOS-Dock physical tile zoom & scroll progress */}
      <nav
        aria-label="Section navigation rail"
        data-icon-rail="true"
        className="fixed top-1/2 left-4 z-40 hidden -translate-y-1/2 select-none [@media(min-width:900px)_and_(min-height:540px)]:block"
      >
        <div
          onPointerEnter={onRailPointerMove}
          onPointerMove={onRailPointerMove}
          onPointerLeave={onRailPointerLeave}
          className={`relative flex flex-col items-center rounded-[26px] border py-2.5 pr-2 pl-3 shadow-[var(--shadow-elegant)] backdrop-blur-xl ${
            darkSurface
              ? "border-white/15 bg-[#090e20]/88 text-slate-200"
              : "border-slate-900/12 bg-[#f3f4f8]/88 text-slate-900"
          }`}
        >
          {/* Integrated slim vertical scroll progress hairline inside the left rail edge */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-4 bottom-12 left-[5px] w-[2px] overflow-hidden rounded-full ${
              darkSurface ? "bg-white/10" : "bg-slate-900/12"
            }`}
          >
            <div
              className="h-full w-full origin-top rounded-full bg-primary transition-transform duration-150 ease-out motion-reduce:transition-none"
              style={{ transform: `scaleY(${lineProgress})` }}
            />
          </div>

          {/* Dock icons column */}
          <div ref={iconsColRef} className="relative flex flex-col items-center gap-1.5">
            {/* Soft cursor-tracking ambient spotlight behind zooming tiles */}
            <div
              ref={glowRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-0 h-14 rounded-2xl opacity-0 transition-opacity duration-200 motion-reduce:hidden"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--primary) 24%, transparent), transparent 74%)",
              }}
            />

            {PORTFOLIO_SECTIONS.map((sec, idx) => {
              const Icon = SECTION_ICONS[sec.id] ?? Home;
              const isActive = idx === activeSectionIndex;

              return (
                <button
                  key={sec.id}
                  ref={(el) => {
                    btnRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  onFocus={(e) => onButtonKeyFocus(idx, e)}
                  onBlur={onButtonBlur}
                  aria-label={`Jump to ${sec.label}`}
                  aria-current={isActive ? "location" : undefined}
                  style={{
                    width: `${BASE_TILE_PX}px`,
                    height: `${BASE_TILE_PX}px`,
                    borderRadius: "13px",
                  }}
                  className={`group relative z-10 flex shrink-0 cursor-pointer items-center justify-center border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    isActive
                      ? "border-primary/30 bg-primary/18 text-primary"
                      : darkSurface
                        ? "border-white/[0.08] bg-white/[0.05] text-slate-300 hover:text-white"
                        : "border-slate-900/[0.07] bg-white/90 text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {/* Active left pill bar */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-2 bottom-2 left-0.5 w-[2.5px] rounded-full bg-primary transition-[opacity,transform] duration-200 motion-reduce:transition-none ${
                      isActive ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0"
                    }`}
                  />

                  <span
                    ref={(el) => {
                      iconWrapRefs.current[idx] = el;
                    }}
                    className="inline-flex items-center justify-center will-change-transform motion-reduce:!transform-none"
                  >
                    <Icon className="size-[17px]" />
                  </span>

                  {/* Hover / focus tooltip pill showing section label */}
                  <span
                    role="tooltip"
                    className={`pointer-events-none absolute left-full z-50 ml-2.5 -translate-x-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap opacity-0 shadow-md backdrop-blur-md transition-[opacity,transform] duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none ${
                      darkSurface
                        ? "border-white/15 bg-[#0a1022]/95 text-slate-100"
                        : "border-slate-900/12 bg-white/95 text-slate-900"
                    }`}
                  >
                    {sec.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Compact progress counter integrated into bottom of the single rail */}
          <span
            aria-live="polite"
            className={`mt-2 w-full border-t pt-2 text-center font-mono text-[10px] font-bold tracking-tight tabular-nums ${
              darkSurface ? "border-white/10 text-slate-400" : "border-slate-900/10 text-slate-500"
            }`}
          >
            {activeSectionIndex + 1}/{PORTFOLIO_SECTIONS.length}
          </span>
        </div>
      </nav>

      {/* Mobile / Narrow (< 900px): slim top progress bar flush below navbar */}
      <nav
        aria-label="Mobile section scroll progress"
        data-workflow-stepper="mobile"
        className="fixed inset-x-0 top-[81px] z-40 border-b border-border/50 bg-background/85 backdrop-blur-md sm:top-[89px] min-[900px]:hidden"
      >
        <div className="mx-auto flex h-8 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <div className="relative flex flex-1 items-center">
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full w-full origin-left bg-primary transition-transform duration-150 ease-out motion-reduce:transition-none"
                style={{ transform: `scaleX(${lineProgress})` }}
              />
            </div>

            {WORKFLOW_STEPS.map((step, idx) => {
              const isActive = idx === activeStepIndex;
              const isPassed = idx < activeStepIndex;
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

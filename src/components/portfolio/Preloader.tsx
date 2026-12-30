import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Moon, Sparkles, Sun } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import {
  THEMES,
  applyColorMode,
  applyTheme,
  getSavedColorMode,
  type ColorMode,
  type ThemeOption,
} from "./ThemeCustomizer";

/** Tells the hero it can start its load-in sequence (fires once). */
function signalPreloaderDone() {
  if (typeof window === "undefined") return;
  const w = window as Window & { __preloaderDone?: boolean };
  if (w.__preloaderDone) return;
  w.__preloaderDone = true;
  window.dispatchEvent(new Event("preloader:done"));
}

type Phase = "loading" | "welcome" | "exiting";

const PIPELINE_NODES = [
  { label: "User", threshold: 8 },
  { label: "AI", threshold: 28 },
  { label: "Agent", threshold: 52 },
  { label: "Tools", threshold: 75 },
  { label: "Action", threshold: 94 },
] as const;

const WELCOME_WORD = "WELCOME";
const LETTER_START_MS = 180;
const LETTER_STAGGER_MS = 68;
const SUBTITLE_DELAY_MS = 740;
const ACTIONS_DELAY_MS = 980;
const AUTO_ENTER_MS = 4600;
const CURTAIN_MS = 620;

function getBootStage(progress: number): string {
  if (progress < 28) return "01 / 04 · Initializing AI Agent Runtime";
  if (progress < 58) return "02 / 04 · Indexing RAG & Full-Stack Builds";
  if (progress < 92) return "03 / 04 · Calibrating 3D Interactive Stage";
  return "04 / 04 · Workspace Ready";
}

const RING_RADIUS = 50;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const delay = (ms: number) => ({ "--wd": `${ms}ms` }) as CSSProperties;

export function Preloader() {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<Phase>("loading");
  const [visible, setVisible] = useState(true);
  const [defaultMode, setDefaultMode] = useState<ColorMode>("light");
  const [controlsHovered, setControlsHovered] = useState(false);
  const [accentTouched, setAccentTouched] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(Math.ceil(AUTO_ENTER_MS / 1000));
  const [activeThemeId, setActiveThemeId] = useState("default-gold");

  const rootRef = useRef<HTMLDivElement | null>(null);
  const defaultBtnRef = useRef<HTMLButtonElement | null>(null);
  const phaseRef = useRef<Phase>("loading");
  const defaultModeRef = useRef<ColorMode>("light");
  const rafRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const cancelRaf = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  /** 100% reached (or skipped during loading): transition to the 3D welcome stage. */
  const goWelcome = useCallback(() => {
    if (phaseRef.current !== "loading") return;
    phaseRef.current = "welcome";
    cancelRaf();
    setProgress(100);
    setPhase("welcome");
  }, []);

  /** Apply chosen mode, split the architectural curtains and reveal the Hero. */
  const enter = useCallback((mode?: ColorMode) => {
    if (phaseRef.current === "exiting") return;
    phaseRef.current = "exiting";
    cancelRaf();
    applyColorMode(mode ?? defaultModeRef.current);
    setProgress(100);
    setPhase("exiting");
    signalPreloaderDone();
    exitTimerRef.current = window.setTimeout(() => setVisible(false), CURTAIN_MS);
  }, []);

  // Sync visitor's saved color mode & accent palette after hydration
  useEffect(() => {
    const saved = getSavedColorMode();
    defaultModeRef.current = saved;
    setDefaultMode(saved);
    setActiveThemeId(localStorage.getItem("portfolio_theme") || "default-gold");
  }, []);

  // Counter (0 -> 100%) + keyboard shortcuts
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      signalPreloaderDone();
      return;
    }

    const durationMs = 1050;
    const start = performance.now();
    const tick = (now: number) => {
      if (phaseRef.current !== "loading") return;
      const t = Math.min(1, Math.max(0, now - start) / durationMs);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setProgress(Math.min(100, Math.round(6 + eased * 94)));
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        window.setTimeout(goWelcome, 140);
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);

    // Safety fallback if background tab throttles rAF
    const safetyTimer = window.setTimeout(goWelcome, 1850);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        enter();
        return;
      }
      if (e.key !== "Enter" && e.key !== " ") return;
      if ((e.target as HTMLElement | null)?.closest("button")) return;
      e.preventDefault();
      if (phaseRef.current === "loading") goWelcome();
      else enter();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelRaf();
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      window.clearTimeout(safetyTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [goWelcome, enter]);

  // Lock page scroll while preloader stage is active
  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible]);

  // Move focus onto the default mode button once actions glide in
  useEffect(() => {
    if (phase !== "welcome") return;
    const t = window.setTimeout(
      () => defaultBtnRef.current?.focus({ preventScroll: true }),
      ACTIONS_DELAY_MS + 60,
    );
    return () => window.clearTimeout(t);
  }, [phase]);

  const autoPaused = accentTouched || controlsHovered;

  // Auto-enter countdown (pauses while hovering controls or after picking an accent)
  useEffect(() => {
    if (phase !== "welcome" || autoPaused) return;
    const leadIn = secondsLeft === Math.ceil(AUTO_ENTER_MS / 1000) ? ACTIONS_DELAY_MS : 0;
    const duration = AUTO_ENTER_MS;
    const startAt = performance.now() + leadIn;
    const autoTimer = window.setTimeout(() => enter(), leadIn + duration);
    const interval = window.setInterval(() => {
      const elapsed = Math.max(0, performance.now() - startAt);
      const remaining = Math.max(0, duration - elapsed);
      setSecondsLeft(Math.max(1, Math.ceil(remaining / 1000)));
    }, 180);
    return () => {
      window.clearTimeout(autoTimer);
      window.clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, autoPaused, enter]);

  /** Feeds normalized cursor (-1..1) into CSS 3D floor & monument tilt variables. */
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !rootRef.current) return;
    const mx = (e.clientX / window.innerWidth) * 2 - 1;
    const my = (e.clientY / window.innerHeight) * 2 - 1;
    rootRef.current.style.setProperty("--mx", mx.toFixed(3));
    rootRef.current.style.setProperty("--my", my.toFixed(3));
  };

  const onRootClick = () => {
    if (phaseRef.current === "loading") goWelcome();
    else if (phaseRef.current === "welcome") enter();
  };

  const pickAccent = (theme: ThemeOption) => {
    applyTheme(theme);
    setActiveThemeId(theme.id);
    setAccentTouched(true);
  };

  if (!visible) return null;

  const exiting = phase === "exiting";
  const loading = phase === "loading";
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress / 100);
  const paddedProgress = String(progress).padStart(2, "0");
  const modes: { id: ColorMode; label: string; sub: string; icon: typeof Sun }[] = [
    { id: "light", label: "Enter in Light", sub: "Crisp daylight", icon: Sun },
    { id: "dark", label: "Enter in Dark", sub: "Midnight indigo", icon: Moon },
  ];

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Nellaballi Kishan Kumar's portfolio"
      aria-busy={loading}
      data-preloader="true"
      data-preloader-state={phase}
      onClick={onRootClick}
      onPointerMove={onPointerMove}
      className={`fixed inset-0 z-[110] cursor-pointer overflow-hidden select-none motion-reduce:hidden ${
        exiting ? "pointer-events-none" : ""
      }`}
    >
      {/* Top Architectural Split Curtain: Starfield Back Wall + Horizon Sky Bloom */}
      <div
        className={`preloader-curtain-panel absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-[#060b18] ${
          exiting ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="preloader-grid absolute inset-x-0 top-0 h-[100vh] opacity-65" />
        <div
          className="pointer-events-none absolute -top-28 left-1/2 h-96 w-[38rem] -translate-x-1/2 rounded-full opacity-25 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--primary) 65%, transparent), transparent 70%)",
          }}
        />
        <div className="preloader-horizon-glow absolute inset-x-0 bottom-0 h-44" />
        <span className="preloader-beam-x top-[28%]" />
      </div>

      {/* Bottom Architectural Split Curtain: Mouse-Reactive 3D Gold Perspective Grid Floor */}
      <div
        className={`preloader-curtain-panel absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-[#060b18] ${
          exiting ? "translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="preloader-floor-scene absolute inset-0 overflow-hidden">
          <div className="preloader-floor" />
        </div>
        <div className="preloader-horizon-glow preloader-horizon-glow--floor absolute inset-x-0 top-0 h-36" />
        <div
          className="pointer-events-none absolute -bottom-32 left-1/2 h-96 w-[38rem] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--primary) 55%, transparent), transparent 70%)",
          }}
        />
      </div>

      {/* Glowing Center Horizon Seam */}
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[1.5px] -translate-y-1/2 transition-all duration-500"
        style={{
          background:
            "linear-gradient(90deg, transparent 4%, color-mix(in oklab, var(--primary) 50%, transparent) 26%, var(--primary-glow) 50%, color-mix(in oklab, var(--primary) 50%, transparent) 74%, transparent 96%)",
          opacity: exiting ? 0 : !loading ? 0.95 : progress > 75 ? 0.75 : 0.32,
          boxShadow: !loading
            ? "0 0 24px 2px color-mix(in oklab, var(--primary) 55%, transparent)"
            : "none",
        }}
      />

      {/* Outer Editorial HUD Frame + Phase 1 Loading Crest */}
      <div
        className={`relative z-30 flex h-full w-full flex-col justify-between px-5 py-4 text-[#f5efe2] transition-[opacity,transform] duration-250 ease-out sm:px-10 sm:py-7 ${
          exiting ? "scale-[0.97] opacity-0" : "scale-100 opacity-100"
        }`}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 text-[10px] font-semibold tracking-[0.2em] text-slate-400 uppercase sm:gap-4 sm:text-[11px] sm:tracking-[0.22em]">
          <span className="inline-flex items-center gap-2 whitespace-nowrap text-slate-200">
            <span className="size-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.85)]" />
            <span className="hidden sm:inline">Open to Placements &amp; Internships</span>
            <span className="sm:hidden">Open to Internships &amp; Roles</span>
          </span>
          <span className="hidden whitespace-nowrap sm:inline">
            {PROFILE.location} · AI &amp; Full-Stack
          </span>
          <span className="whitespace-nowrap sm:hidden">{PROFILE.location}</span>
        </div>

        {/* Phase 1: NK Orbital Crest, Name & 5-Node Pipeline (fades out cleanly at 100%) */}
        <div
          aria-hidden={!loading}
          className={`mx-auto flex w-full max-w-3xl flex-col items-center text-center transition-[opacity,transform,filter] duration-300 ease-out ${
            loading
              ? "translate-y-0 scale-100 opacity-100 blur-0"
              : "pointer-events-none -translate-y-6 scale-95 opacity-0 blur-sm"
          }`}
        >
          <div className="relative grid size-28 place-items-center sm:size-36">
            <div
              className="pointer-events-none absolute inset-2 rounded-full blur-2xl"
              style={{
                background: "radial-gradient(circle, var(--primary), transparent 72%)",
                opacity: 0.16 + (progress / 100) * 0.26,
              }}
            />
            <div className="preloader-orbit absolute inset-0 rounded-full border border-dashed border-white/16">
              <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_12px_var(--primary)]" />
              <span className="absolute -bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-primary/65" />
            </div>
            <div className="preloader-orbit-reverse absolute inset-2.5 rounded-full border border-white/[0.07]" />
            <svg viewBox="0 0 120 120" className="size-24 -rotate-90 sm:size-32" fill="none">
              <circle
                cx="60"
                cy="60"
                r={RING_RADIUS}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="2.2"
              />
              <circle
                cx="60"
                cy="60"
                r={RING_RADIUS}
                stroke="var(--primary)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute grid size-16 place-items-center rounded-2xl border border-white/16 bg-[#0c142c]/95 shadow-[0_16px_36px_-10px_rgba(0,0,0,0.8)] backdrop-blur-md sm:size-20">
              <span className="font-display text-2xl font-black tracking-[0.08em] text-[#f5efe2] sm:text-3xl">
                NK
              </span>
              <span className="absolute bottom-2 h-[2px] w-6 rounded-full bg-primary" />
            </div>
          </div>

          <p className="preloader-enter-1 mt-5 inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.045] px-4 py-1.5 text-[9.5px] font-bold tracking-[0.18em] whitespace-nowrap text-primary-glow uppercase sm:mt-6 sm:px-5 sm:text-xs sm:tracking-[0.24em]">
            <span>AI Agent Builder · Full-Stack Developer</span>
          </p>

          <h1 className="mt-3.5 font-display text-4xl leading-[1.04] font-black tracking-[-0.025em] sm:mt-5 sm:text-6xl md:text-7xl">
            <span className="block overflow-hidden pb-1">
              <span className="preloader-line-1 block text-[#f5efe2]">Nellaballi</span>
            </span>
            <span className="block overflow-hidden pb-1.5">
              <span className="preloader-line-2 preloader-name-shimmer block">Kishan Kumar</span>
            </span>
          </h1>

          <div className="preloader-enter-2 mt-7 w-full max-w-lg px-1 sm:mt-9">
            <div className="relative flex items-center justify-between">
              <div className="absolute top-[5px] right-6 left-6 h-[1.5px] overflow-hidden rounded-full bg-white/12">
                <div
                  className="h-full w-full origin-left bg-primary"
                  style={{ transform: `scaleX(${Math.min(1, progress / 100)})` }}
                />
              </div>
              {PIPELINE_NODES.map((node) => {
                const reached = progress >= node.threshold;
                return (
                  <div
                    key={node.label}
                    className="relative z-10 flex w-12 flex-col items-center gap-2"
                  >
                    <span
                      className={`size-2.5 rounded-full border ${
                        reached
                          ? "scale-110 border-primary bg-primary shadow-[0_0_10px_var(--primary)]"
                          : "border-white/25 bg-[#060b18]"
                      }`}
                    />
                    <span
                      className={`font-mono text-[9px] font-semibold tracking-[0.18em] uppercase sm:text-[10px] ${
                        reached ? "text-[#f5efe2]" : "text-slate-500"
                      }`}
                    >
                      {node.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Telemetry & Counter */}
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate font-mono text-[11px] font-medium tracking-wider text-slate-300 sm:text-xs">
              {loading ? getBootStage(progress) : "04 / 04 · Interactive Portfolio Ready"}
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-slate-500 uppercase">
              {loading
                ? "Loading · Click anywhere to skip"
                : "Select appearance · Click anywhere or press Esc to enter"}
            </p>
          </div>
          <div
            className={`flex shrink-0 items-baseline gap-1 leading-none transition-opacity duration-500 ${
              loading ? "opacity-100" : "opacity-35"
            }`}
          >
            <span
              className="text-4xl tracking-tight text-[#f5efe2] tabular-nums sm:text-6xl"
              style={{ fontFamily: "var(--font-condensed)" }}
            >
              {paddedProgress}
            </span>
            <span className="font-display text-base font-bold text-primary sm:text-xl">%</span>
          </div>
        </div>
      </div>

      {/* Phase 2: 3D Architectural WELCOME Monument + Mode & Accent Stage */}
      {!loading ? (
        <div
          data-welcome-stage="true"
          className={`welcome-stage absolute inset-0 z-40 text-[#f5efe2] transition-[opacity,transform] duration-300 ease-out ${
            exiting ? "scale-[1.03] opacity-0" : "scale-100 opacity-100"
          }`}
        >
          {/* Upper Horizon Anchor: Eyebrow + 3D Extruded WELCOME standing directly on the horizon */}
          <div className="pointer-events-none absolute inset-x-0 bottom-1/2 flex flex-col items-center px-4">
            <p
              className="welcome-fade-down mb-2.5 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 font-mono text-[10px] font-semibold tracking-[0.26em] text-primary-glow uppercase backdrop-blur-sm sm:mb-4 sm:px-4 sm:text-[11px]"
              style={delay(80)}
            >
              <Sparkles className="size-3 text-primary" />
              <span>Nellaballi Kishan Kumar</span>
            </p>

            <div className="welcome-perspective">
              <h2 className="welcome-word" aria-label="Welcome">
                {WELCOME_WORD.split("").map((ch, i) => (
                  <span
                    key={`${ch}-${i}`}
                    aria-hidden="true"
                    data-ch={ch}
                    className="welcome-letter"
                    style={
                      {
                        "--ld": `${LETTER_START_MS + i * LETTER_STAGGER_MS}ms`,
                        "--sd": `${LETTER_START_MS + WELCOME_WORD.length * LETTER_STAGGER_MS + 80 + i * 45}ms`,
                      } as CSSProperties
                    }
                  >
                    <span className="welcome-letter-face" data-ch={ch}>
                      {ch}
                    </span>
                  </span>
                ))}
              </h2>
            </div>
          </div>

          {/* Mirrored Floor Reflection shimmering on the 3D perspective grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 flex justify-center overflow-hidden px-4"
          >
            <div className="welcome-reflection-word">
              {WELCOME_WORD.split("").map((ch, i) => (
                <span
                  key={`ref-${ch}-${i}`}
                  className="welcome-reflection-letter"
                  style={
                    { "--ld": `${LETTER_START_MS + i * LETTER_STAGGER_MS}ms` } as CSSProperties
                  }
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          {/* Lower Horizon Stage: "to my portfolio", Mode Launch Buttons & Live Accent Swatches */}
          <div className="welcome-below pointer-events-none absolute inset-x-0 top-1/2 flex flex-col items-center px-4 pt-3.5 sm:pt-5">
            <p
              className="welcome-subtitle flex items-center gap-3.5 sm:gap-6"
              style={delay(SUBTITLE_DELAY_MS)}
            >
              <span className="welcome-rule welcome-rule--left h-px w-12 sm:w-24 md:w-28" />
              <span
                className="text-2xl leading-tight tracking-wide text-[#f5efe2]/95 italic sm:text-4xl md:text-[2.6rem]"
                style={{ fontFamily: "var(--font-serif-editorial)" }}
              >
                to my portfolio
              </span>
              <span className="welcome-rule welcome-rule--right h-px w-12 sm:w-24 md:w-28" />
            </p>

            {/* Interactive Controls Pod (pauses auto-enter while hovered) */}
            <div
              onMouseEnter={() => setControlsHovered(true)}
              onMouseLeave={() => setControlsHovered(false)}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto mt-3.5 flex flex-col items-center sm:mt-4"
            >
              <div
                className="welcome-fade-up flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5"
                style={delay(ACTIONS_DELAY_MS)}
              >
                {modes.map((m) => {
                  const isDefault = m.id === defaultMode;
                  return (
                    <button
                      key={m.id}
                      ref={isDefault ? defaultBtnRef : undefined}
                      type="button"
                      onClick={() => enter(m.id)}
                      className={`group relative inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 overflow-hidden rounded-2xl px-4 py-2.5 text-left transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:min-h-[50px] sm:px-5 ${
                        isDefault
                          ? "bg-primary text-[#080d1a] shadow-[0_16px_38px_-12px_var(--primary)]"
                          : "border border-white/18 bg-[#0c142c]/80 text-[#f5efe2] backdrop-blur-md hover:border-primary/65 hover:bg-[#111c3d]/90"
                      }`}
                    >
                      {isDefault && !autoPaused ? (
                        <span
                          aria-hidden="true"
                          className="welcome-countdown absolute inset-y-0 left-0 w-full bg-white/25"
                          style={
                            {
                              "--wd": `${ACTIONS_DELAY_MS}ms`,
                              "--wdur": `${AUTO_ENTER_MS}ms`,
                            } as CSSProperties
                          }
                        />
                      ) : null}
                      <span
                        className={`relative grid size-7 shrink-0 place-items-center rounded-xl ${
                          isDefault
                            ? "bg-black/15 text-[#080d1a]"
                            : "bg-primary/15 text-primary-glow"
                        }`}
                      >
                        <m.icon className="size-3.5 sm:size-4" />
                      </span>
                      <span className="relative flex flex-col leading-tight">
                        <span className="text-xs font-extrabold tracking-wide sm:text-sm">
                          {m.label}
                        </span>
                        <span
                          className={`text-[10px] font-medium ${
                            isDefault ? "text-[#080d1a]/75" : "text-slate-400"
                          }`}
                        >
                          {m.sub}
                        </span>
                      </span>
                      <ArrowRight
                        className={`relative ml-0.5 size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 ${
                          isDefault
                            ? "text-[#080d1a]/80"
                            : "text-slate-400 group-hover:text-primary"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Live Accent Palette Bar */}
              <div
                className="welcome-fade-up mt-3.5 flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/10 bg-[#0a1124]/75 px-3.5 py-1.5 backdrop-blur-md sm:mt-4 sm:gap-2.5"
                style={delay(ACTIONS_DELAY_MS + 140)}
                role="group"
                aria-label="Accent colour"
              >
                <span className="mr-0.5 font-mono text-[9.5px] font-semibold tracking-[0.18em] text-slate-400 uppercase sm:text-[10px]">
                  Theme
                </span>
                {THEMES.map((theme) => {
                  const active = activeThemeId === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      aria-label={`${theme.name} accent`}
                      aria-pressed={active}
                      title={theme.name}
                      onClick={() => pickAccent(theme)}
                      className={`size-3.5 cursor-pointer rounded-full transition-transform hover:scale-125 sm:size-4 ${
                        active ? "ring-2 ring-[#f5efe2] ring-offset-2 ring-offset-[#0a1124]" : ""
                      }`}
                      style={{ backgroundColor: theme.previewHex }}
                    />
                  );
                })}
              </div>

              <p
                className="welcome-fade-up mt-2.5 font-mono text-[10px] tracking-[0.15em] text-slate-400/90 uppercase"
                style={delay(ACTIONS_DELAY_MS + 220)}
              >
                {accentTouched
                  ? "Accent applied · Choose Light or Dark to enter"
                  : controlsHovered
                    ? "Timer paused · Pick your preferred mode"
                    : `Auto-entering in ${defaultMode} mode in ${secondsLeft}s`}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

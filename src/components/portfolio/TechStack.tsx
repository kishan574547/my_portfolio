import { useEffect, useMemo, useRef, useState } from "react";
import { Grip, LayoutGrid, Orbit, RotateCcw } from "lucide-react";
import { TECH } from "@/data/portfolio";
import { Reveal, SectionHeading } from "./ui-bits";

const TECH_ICONS: Record<string, string> = {
  Python: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
  Java: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg",
  C: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/c/c-original.svg",
  "C++": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg",
  JavaScript:
    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
  TypeScript:
    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
  HTML: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
  CSS: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
  React: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
  FastAPI: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg",
  Flask: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flask/flask-original.svg",
  "Node.js": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
  "Tailwind CSS":
    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg",
  Vite: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg",
  Pandas: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pandas/pandas-original.svg",
  NumPy: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/numpy/numpy-original.svg",
  Matplotlib:
    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/matplotlib/matplotlib-original.svg",
  OpenCV: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/opencv/opencv-original.svg",
  "Scikit-learn":
    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/scikitlearn/scikitlearn-original.svg",
  Tableau: "/tableau.svg",
  PostgreSQL:
    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
  MySQL: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg",
  MongoDB: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
  Supabase: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg",
  Git: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
  GitHub: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg",
  Docker: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg",
  Kubernetes:
    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-original.svg",
  AWS: "/aws.svg",
  "VS Code": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg",
  Linux: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg",
};

interface SphereSkill {
  name: string;
  group: string;
  iconUrl: string | undefined;
  x: number;
  y: number;
  z: number;
}

function InteractiveSkillSphere({
  skills,
  activeGroup,
  onHoverSkill,
}: {
  skills: SphereSkill[];
  activeGroup: string;
  onHoverSkill: (skill: { name: string; group: string } | null) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const activeGroupRef = useRef(activeGroup);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const hoveredIdxRef = useRef<number | null>(null);

  activeGroupRef.current = activeGroup;
  hoveredIdxRef.current = hoveredIdx;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof window === "undefined") return;

    let spin = 0;
    let dragVel = 0;
    const baseVel = 0.24; // rad/s
    let pointerDown = false;
    let activePointerId: number | null = null;
    let axisLock: "none" | "horizontal" | "vertical" = "none";
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastTime = performance.now();
    let isInView = true;
    let isVisible = document.visibilityState === "visible";
    let rafId: number | null = null;

    const renderFrame = (now: number) => {
      rafId = null;
      if (!isInView || !isVisible) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!pointerDown || axisLock !== "horizontal") {
        const pausedByHover = hoveredIdxRef.current !== null;
        const autoSpeed = pausedByHover ? 0 : baseVel;
        spin += (autoSpeed + dragVel) * dt;
        dragVel *= Math.exp(-3.8 * dt);
        if (Math.abs(dragVel) < 0.004) dragVel = 0;
      }

      const stageW = stage.clientWidth || 640;
      const stageH = stage.clientHeight || 420;
      const rx = Math.min(stageW * 0.4, 275);
      const ry = Math.min(stageH * 0.41, 178);
      const cosS = Math.cos(spin);
      const sinS = Math.sin(spin);
      const filterGroup = activeGroupRef.current;

      for (let i = 0; i < skills.length; i++) {
        const el = tagRefs.current[i];
        const s = skills[i];
        if (!el || !s) continue;

        const x = s.x * cosS - s.z * sinS;
        const z = s.x * sinS + s.z * cosS;
        const depth = (z + 1) * 0.5;
        const scale = 0.72 + depth * 0.42;

        const matchesFilter = filterGroup === "All" || s.group === filterGroup;
        const isHovered = hoveredIdxRef.current === i;
        const baseOpacity = 0.3 + depth * 0.68;
        const opacity = matchesFilter ? (isHovered ? 1 : baseOpacity) : baseOpacity * 0.22;

        el.style.transform = `translate3d(${(x * rx).toFixed(1)}px, ${(s.y * ry).toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(depth * 100) + (isHovered ? 40 : 0));

        const frontHighlight = (z > 0.32 && matchesFilter) || isHovered;
        el.dataset["front"] = frontHighlight ? "true" : "false";
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (rafId === null && isInView && isVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      pointerDown = true;
      activePointerId = e.pointerId;
      axisLock = "none";
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      dragVel = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDown || activePointerId !== e.pointerId) return;

      const dxTotal = e.clientX - startX;
      const dyTotal = e.clientY - startY;
      if (axisLock === "none" && Math.hypot(dxTotal, dyTotal) > 6) {
        if (Math.abs(dyTotal) > Math.abs(dxTotal) * 1.1 && e.pointerType !== "mouse") {
          axisLock = "vertical";
          pointerDown = false;
          setIsDragging(false);
          return;
        }
        axisLock = "horizontal";
        setIsDragging(true);
      }

      if (axisLock !== "horizontal") return;

      const dx = e.clientX - lastX;
      lastX = e.clientX;
      const deltaAngle = dx * 0.0065;
      spin += deltaAngle;
      dragVel = Math.max(-5.5, Math.min(5.5, deltaAngle * 42));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown || activePointerId !== e.pointerId) return;
      pointerDown = false;
      activePointerId = null;
      axisLock = "none";
      setIsDragging(false);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        if (isInView) {
          startLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.01, rootMargin: "60px 0px" },
    );
    io.observe(stage);

    const onVisChange = () => {
      isVisible = document.visibilityState === "visible";
      if (isVisible) startLoop();
      else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    stage.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    document.addEventListener("visibilitychange", onVisChange);

    startLoop();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      stage.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, [skills]);

  return (
    <div
      ref={stageRef}
      role="region"
      aria-label="Interactive 3D skill sphere. Drag sideways to rotate."
      className={`relative h-[380px] w-full overflow-hidden rounded-3xl border border-border/80 bg-surface/55 backdrop-blur-md select-none sm:h-[440px] ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      style={{ touchAction: "pan-y" }}
    >
      {skills.map((skill, idx) => (
        <span
          key={skill.name}
          ref={(el) => {
            tagRefs.current[idx] = el;
          }}
          onPointerEnter={() => {
            setHoveredIdx(idx);
            onHoverSkill({ name: skill.name, group: skill.group });
          }}
          onPointerLeave={() => {
            setHoveredIdx((prev) => (prev === idx ? null : prev));
            onHoverSkill(null);
          }}
          data-front="false"
          className="absolute top-1/2 left-1/2 inline-flex items-center gap-2 rounded-full border border-border bg-surface/90 px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-foreground/85 shadow-sm transition-colors duration-150 data-[front=true]:border-primary/60 data-[front=true]:text-primary-glow sm:px-4 sm:py-2 sm:text-sm"
          style={{ willChange: "transform, opacity" }}
        >
          {skill.iconUrl ? (
            <img
              src={skill.iconUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none size-4 object-contain"
              loading="lazy"
            />
          ) : null}
          <span>{skill.name}</span>
        </span>
      ))}
    </div>
  );
}

interface BoardChipPos {
  leftPct: number;
  topPct: number;
  rotateDeg: number;
}

function buildInitialBoardPositions(count: number): BoardChipPos[] {
  return Array.from({ length: count }, (_, i) => {
    const cols = 4;
    const col = i % cols;
    const row = Math.floor(i / cols);
    return {
      leftPct: 7 + col * 22 + ((i * 5) % 6),
      topPct: 6 + row * 11 + (i % 3) * 1.5,
      rotateDeg: ((i * 11) % 13) - 6,
    };
  });
}

function DraggableStickerBoard({
  skills,
  activeGroup,
  onHoverSkill,
}: {
  skills: SphereSkill[];
  activeGroup: string;
  onHoverSkill: (skill: { name: string; group: string } | null) => void;
}) {
  const boardRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [positions, setPositions] = useState<BoardChipPos[]>(() =>
    buildInitialBoardPositions(skills.length),
  );
  const [topOrder, setTopOrder] = useState<number[]>(() => skills.map((_, i) => i));
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const dragStateRef = useRef<{
    idx: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const resetBoard = () => {
    setPositions(buildInitialBoardPositions(skills.length));
    setTopOrder(skills.map((_, i) => i));
  };

  const onChipPointerDown = (e: React.PointerEvent<HTMLButtonElement>, idx: number) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const chip = chipRefs.current[idx];
    const board = boardRef.current;
    if (!chip || !board) return;

    chip.setPointerCapture(e.pointerId);
    const chipRect = chip.getBoundingClientRect();
    dragStateRef.current = {
      idx,
      offsetX: e.clientX - chipRect.left,
      offsetY: e.clientY - chipRect.top,
    };
    setDraggingIdx(idx);
    setTopOrder((prev) => [...prev.filter((id) => id !== idx), idx]);
  };

  const onChipPointerMove = (e: React.PointerEvent<HTMLButtonElement>, idx: number) => {
    const drag = dragStateRef.current;
    const board = boardRef.current;
    const chip = chipRefs.current[idx];
    if (!drag || drag.idx !== idx || !board || !chip) return;

    const boardRect = board.getBoundingClientRect();
    const maxW = Math.max(1, boardRect.width - chip.offsetWidth);
    const maxH = Math.max(1, boardRect.height - chip.offsetHeight);

    const nextX = Math.max(4, Math.min(maxW - 4, e.clientX - boardRect.left - drag.offsetX));
    const nextY = Math.max(4, Math.min(maxH - 4, e.clientY - boardRect.top - drag.offsetY));

    const leftPct = (nextX / boardRect.width) * 100;
    const topPct = (nextY / boardRect.height) * 100;

    setPositions((prev) => prev.map((p, i) => (i === idx ? { leftPct, topPct, rotateDeg: 0 } : p)));
  };

  const onChipPointerUp = (e: React.PointerEvent<HTMLButtonElement>, idx: number) => {
    if (dragStateRef.current?.idx === idx) {
      const chip = chipRefs.current[idx];
      if (chip?.hasPointerCapture(e.pointerId)) {
        chip.releasePointerCapture(e.pointerId);
      }
      dragStateRef.current = null;
      setDraggingIdx(null);
    }
  };

  return (
    <div>
      <div
        ref={boardRef}
        role="region"
        aria-label="Interactive skill sticker board. Drag any skill chip to rearrange."
        className="relative h-[400px] w-full overflow-hidden rounded-3xl border border-border/80 bg-surface/55 backdrop-blur-md select-none sm:h-[440px]"
        style={{ touchAction: "pan-y" }}
      >
        {skills.map((skill, idx) => {
          const pos = positions[idx] ?? { leftPct: 10, topPct: 10, rotateDeg: 0 };
          const matchesFilter = activeGroup === "All" || skill.group === activeGroup;
          const isDragging = draggingIdx === idx;
          const zIdx = topOrder.indexOf(idx) + 1;

          return (
            <button
              key={skill.name}
              type="button"
              data-board-chip="true"
              ref={(el) => {
                chipRefs.current[idx] = el;
              }}
              onPointerDown={(e) => onChipPointerDown(e, idx)}
              onPointerMove={(e) => onChipPointerMove(e, idx)}
              onPointerUp={(e) => onChipPointerUp(e, idx)}
              onPointerCancel={(e) => onChipPointerUp(e, idx)}
              onPointerEnter={() => onHoverSkill({ name: skill.name, group: skill.group })}
              onPointerLeave={() => onHoverSkill(null)}
              className={`absolute inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shadow-sm transition-[opacity,border-color,box-shadow] duration-150 sm:px-4 sm:py-2 sm:text-sm ${
                isDragging
                  ? "cursor-grabbing border-primary bg-surface text-primary-glow shadow-lg"
                  : matchesFilter
                    ? "cursor-grab border-border bg-surface/95 text-foreground hover:border-primary/65 hover:text-primary-glow"
                    : "cursor-grab border-border/40 bg-surface/55 text-muted-foreground opacity-30"
              }`}
              style={{
                left: `${pos.leftPct.toFixed(2)}%`,
                top: `${pos.topPct.toFixed(2)}%`,
                transform: `rotate(${isDragging ? 0 : pos.rotateDeg}deg)`,
                zIndex: zIdx,
                touchAction: "none",
              }}
            >
              {skill.iconUrl ? (
                <img
                  src={skill.iconUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none size-4 object-contain"
                  loading="lazy"
                />
              ) : null}
              <span>{skill.name}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>Drag any skill sticker around the board to arrange</span>
        <button
          type="button"
          onClick={resetBoard}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface/70 px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary/50"
        >
          <RotateCcw className="size-3" />
          Reset layout
        </button>
      </div>
    </div>
  );
}

export function TechStack() {
  const [activeGroup, setActiveGroup] = useState<string>("All");
  const [viewMode, setViewMode] = useState<"sphere" | "board" | "grid">("sphere");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [hoveredSkill, setHoveredSkill] = useState<{ name: string; group: string } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) setViewMode("grid");
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const sphereSkills = useMemo<SphereSkill[]>(() => {
    const flat = TECH.flatMap((g) => g.items.map((name) => ({ name, group: g.group })));
    const total = flat.length;
    return flat.map((item, i) => {
      const y = 1 - (2 * (i + 0.5)) / total;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const a = i * 2.39996;
      return {
        name: item.name,
        group: item.group,
        iconUrl: TECH_ICONS[item.name],
        x: Math.cos(a) * r,
        y,
        z: Math.sin(a) * r,
      };
    });
  }, []);

  const activeMode = prefersReducedMotion ? "grid" : viewMode;

  return (
    <section id="stack" className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 min-[900px]:pl-[152px]">
        <div className="mx-auto w-full max-w-6xl">
          <Reveal>
            <SectionHeading
              eyebrow="Tech stack"
              title="Tools I build with"
              description="Spin the 3D sphere, drag skill stickers on the board, or switch to the full category grid."
            />
          </Reveal>

          <Reveal delay={140}>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {["All", ...TECH.map((g) => g.group)].map((group) => {
                  const isActive = activeGroup === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={() => setActiveGroup(group)}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        isActive
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-surface/70 text-muted-foreground hover:border-primary/50 hover:text-foreground"
                      }`}
                    >
                      {group}
                    </button>
                  );
                })}
              </div>

              {!prefersReducedMotion ? (
                <div className="inline-flex items-center rounded-full border border-border bg-surface/70 p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("sphere")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      activeMode === "sphere"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Orbit className="size-3.5" />
                    Sphere
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("board")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      activeMode === "board"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Grip className="size-3.5" />
                    Board
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      activeMode === "grid"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <LayoutGrid className="size-3.5" />
                    Grid
                  </button>
                </div>
              ) : null}
            </div>
          </Reveal>

          {activeMode === "sphere" ? (
            <Reveal delay={200} className="mt-6">
              <InteractiveSkillSphere
                skills={sphereSkills}
                activeGroup={activeGroup}
                onHoverSkill={setHoveredSkill}
              />
              <div className="mt-3 flex min-h-[24px] items-center justify-between text-xs text-muted-foreground">
                <span>
                  {hoveredSkill ? (
                    <>
                      <strong className="font-semibold text-foreground">{hoveredSkill.name}</strong>
                      {" · "}
                      <span className="text-primary-glow">{hoveredSkill.group}</span>
                    </>
                  ) : (
                    "Drag sideways to spin · Hover any skill to inspect"
                  )}
                </span>
                <span className="hidden tabular-nums sm:inline">
                  {sphereSkills.length} technologies
                </span>
              </div>
            </Reveal>
          ) : activeMode === "board" ? (
            <Reveal delay={100} className="mt-6">
              <DraggableStickerBoard
                skills={sphereSkills}
                activeGroup={activeGroup}
                onHoverSkill={setHoveredSkill}
              />
            </Reveal>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {TECH.filter((g) => activeGroup === "All" || g.group === activeGroup).map(
                (group, gi) => (
                  <Reveal key={group.group} delay={gi * 60}>
                    <div className="glass-panel group h-full rounded-2xl p-6 transition-colors hover:border-primary/40">
                      <h3 className="font-display text-sm font-semibold tracking-[0.16em] text-primary-glow uppercase">
                        {group.group}
                      </h3>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        {group.items.map((item) => {
                          const iconUrl = TECH_ICONS[item];
                          return (
                            <span
                              key={item}
                              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-2/60 px-3.5 py-2 text-sm font-medium text-foreground/90 transition-colors duration-200 hover:border-primary/60 hover:bg-surface-2 hover:text-foreground"
                            >
                              {iconUrl ? (
                                <img
                                  src={iconUrl}
                                  alt={`${item} logo`}
                                  className="size-4 object-contain"
                                  loading="lazy"
                                />
                              ) : null}
                              {item}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </Reveal>
                ),
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

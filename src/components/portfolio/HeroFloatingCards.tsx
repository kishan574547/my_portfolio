import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { FEATURED, PROJECTS } from "@/data/portfolio";

interface FloatingProjectCard {
  name: string;
  description: string;
  href: string;
  positionClass: string;
  floatAnimation: string;
}

const FLOATING_PROJECTS: FloatingProjectCard[] = [
  {
    name: "Redora AI",
    description: FEATURED.tagline,
    href: FEATURED.live,
    positionClass:
      "bottom-[calc(100%+12px)] left-1/2 w-[236px] -translate-x-1/2 2xl:left-auto 2xl:right-0 2xl:translate-x-0",
    floatAnimation: "hero-float-a 4.8s ease-in-out infinite",
  },
  {
    name: PROJECTS[1]?.name ?? "Sri Sai Real Estate",
    description: PROJECTS[1]?.blurb ?? "",
    href: PROJECTS[1]?.live ?? "https://srisairealestate.vercel.app/",
    positionClass:
      "top-[calc(100%+12px)] left-0 w-[186px] 2xl:top-[38%] 2xl:bottom-auto 2xl:left-[calc(100%-8px)] 2xl:w-[216px]",
    floatAnimation: "hero-float-b 5.5s 0.7s ease-in-out infinite",
  },
  {
    name: PROJECTS[2]?.name ?? "Smart Salon",
    description: PROJECTS[2]?.blurb ?? "",
    href: PROJECTS[2]?.live ?? "https://smartsalon-two.vercel.app/",
    positionClass:
      "top-[calc(100%+12px)] right-0 w-[186px] 2xl:right-auto 2xl:left-1/2 2xl:-translate-x-1/2 2xl:w-[228px]",
    floatAnimation: "hero-float-c 5.1s 1.3s ease-in-out infinite",
  },
];

function FloatingCardItem({
  card,
  canTilt,
  reducedMotion,
  isDark,
}: {
  card: FloatingProjectCard;
  canTilt: boolean;
  reducedMotion: boolean;
  isDark: boolean;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLAnchorElement>) => {
      if (!canTilt || reducedMotion || e.pointerType !== "mouse") return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      setTilt({
        rx: Number((-py * 8).toFixed(2)),
        ry: Number((px * 9).toFixed(2)),
        active: true,
      });
    },
    [canTilt, reducedMotion],
  );

  const resetTilt = useCallback(() => {
    setTilt((prev) => (prev.active ? { rx: 0, ry: 0, active: false } : prev));
  }, []);

  return (
    <div
      className={`pointer-events-auto absolute z-20 motion-reduce:!animate-none ${card.positionClass}`}
      style={{
        animation: reducedMotion ? "none" : card.floatAnimation,
        willChange: reducedMotion ? undefined : "transform",
      }}
    >
      <a
        href={card.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${card.name} — ${card.description} (opens in a new tab)`}
        onPointerMove={onPointerMove}
        onPointerLeave={resetTilt}
        onPointerCancel={resetTilt}
        className={`group block rounded-2xl border px-3.5 py-2.5 text-left backdrop-blur-md shadow-[var(--shadow-elegant)] transition-[border-color,transform] duration-200 hover:border-primary/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:!transform-none ${
          isDark
            ? "border-white/15 bg-[#0c1328]/90 text-slate-100 hover:bg-[#131d3b]/95"
            : "border-slate-900/12 bg-white/90 text-slate-900 hover:bg-white"
        }`}
        style={{
          transform:
            canTilt && !reducedMotion
              ? `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${tilt.active ? -2 : 0}px)`
              : undefined,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="size-1.5 shrink-0 rounded-full bg-primary" />
            <span className="truncate font-display text-xs font-bold group-hover:text-primary">
              {card.name}
            </span>
          </span>
          <ArrowUpRight
            className={`size-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          />
        </div>
        <p
          className={`mt-0.5 truncate text-[11px] font-medium ${
            isDark ? "text-slate-400" : "text-slate-600"
          }`}
        >
          {card.description}
        </p>
      </a>
    </div>
  );
}

export function HeroFloatingCards() {
  const [canTilt, setCanTilt] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setCanTilt(fineMq.matches);
      setReducedMotion(motionMq.matches);
    };

    const syncTheme = () => {
      setIsDark(document.documentElement.getAttribute("data-theme") === "dark");
    };

    sync();
    syncTheme();
    fineMq.addEventListener("change", sync);
    motionMq.addEventListener("change", sync);
    window.addEventListener("color-mode-changed", syncTheme);

    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      fineMq.removeEventListener("change", sync);
      motionMq.removeEventListener("change", sync);
      window.removeEventListener("color-mode-changed", syncTheme);
      obs.disconnect();
    };
  }, []);

  return (
    <div
      aria-label="Featured live project previews"
      data-hero-floating-cards="true"
      className="pointer-events-none absolute inset-0 hidden [@media(min-width:1280px)_and_(min-height:800px)]:block"
    >
      {FLOATING_PROJECTS.map((card) => (
        <FloatingCardItem
          key={card.name}
          card={card}
          canTilt={canTilt}
          reducedMotion={reducedMotion}
          isDark={isDark}
        />
      ))}
    </div>
  );
}

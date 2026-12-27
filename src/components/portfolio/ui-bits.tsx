import { useEffect, useRef, type ReactNode } from "react";

export function Reveal({
  children,
  delay = 0,
  direction = "up",
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  direction?: "up" | "left" | "right" | "none";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset["shown"] = "true";
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          el.dataset["shown"] = "true";
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hiddenTransform =
    direction === "left"
      ? "data-[shown=false]:-translate-x-8 data-[shown=false]:opacity-0"
      : direction === "right"
        ? "data-[shown=false]:translate-x-8 data-[shown=false]:opacity-0"
        : direction === "none"
          ? "data-[shown=false]:opacity-0"
          : "data-[shown=false]:translate-y-10 data-[shown=false]:opacity-0";

  return (
    <div
      ref={ref}
      data-shown="false"
      style={{
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`transition-[opacity,transform] duration-700 ${hiddenTransform} data-[shown=true]:translate-x-0 data-[shown=true]:translate-y-0 data-[shown=true]:opacity-100 motion-reduce:translate-x-0 motion-reduce:translate-y-0 motion-reduce:opacity-100 ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset["shown"] = "true";
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          el.dataset["shown"] = "true";
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-shown="false"
      className={`transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] data-[shown=false]:translate-y-10 data-[shown=false]:opacity-0 data-[shown=true]:opacity-100 data-[shown=true]:[translate:none] motion-reduce:[translate:none] motion-reduce:opacity-100 ${className}`}
    >
      {children}
    </div>
  );
}

export function TiltCard({
  children,
  className = "",
  intensity = 7,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (typeof window !== "undefined") {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    }

    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * intensity).toFixed(2);
    const ry = (px * intensity).toFixed(2);
    el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    el.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
    el.dataset["tilted"] = "true";
  };

  const reset = () => {
    const el = ref.current;
    if (el) {
      el.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)";
      el.dataset["tilted"] = "false";
    }
  };

  return (
    <div
      ref={ref}
      data-tilted="false"
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      className={`tilt-3d group/tilt relative ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-data-[tilted=true]/tilt:opacity-100"
        style={{
          background:
            "radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--primary) 10%, transparent), transparent 65%)",
        }}
      />
      {children}
    </div>
  );
}

export function HandUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 20"
      preserveAspectRatio="none"
      className={`heading-underline pointer-events-none h-3.5 w-full text-primary/80 ${className}`}
    >
      <path
        pathLength={1}
        d="M4 14C78 4 184 17 296 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <Reveal delay={0}>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-4 py-1.5 text-xs font-medium tracking-[0.18em] text-primary-glow uppercase">
          {eyebrow}
        </span>
        <h2 className="mt-5 text-3xl font-bold text-balance sm:text-4xl md:text-5xl">
          <span className="relative inline-block pb-2.5">
            {title}
            <HandUnderline className="absolute right-0 bottom-0 left-0" />
          </span>
        </h2>
      </Reveal>
      {description ? (
        <Reveal delay={110}>
          <p className="mt-4 text-base text-muted-foreground text-pretty">{description}</p>
        </Reveal>
      ) : null}
    </div>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-lg border border-border bg-surface-2/70 px-3 py-1 text-xs font-medium text-muted-foreground">
      {children}
    </span>
  );
}

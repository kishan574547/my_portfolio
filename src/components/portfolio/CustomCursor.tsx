import { useEffect, useRef } from "react";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return;

    const cursorEl = cursorRef.current;
    const ringEl = ringRef.current;
    if (!cursorEl || !ringEl) return;

    let mouseX = -100;
    let mouseY = -100;
    let dotX = -100;
    let dotY = -100;
    let ringX = -100;
    let ringY = -100;
    let isVisible = false;
    let rafId = 0;

    const setVisibility = (visible: boolean) => {
      isVisible = visible;
      const opacity = visible ? "1" : "0";
      cursorEl.style.opacity = opacity;
      ringEl.style.opacity = opacity;
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.closest("#certifications") || target.closest("[data-projects-stage]"))
      ) {
        setVisibility(false);
        return;
      }

      if (!isVisible) setVisibility(true);

      const isInteractive = Boolean(
        target &&
          (target.closest("a") ||
            target.closest("button") ||
            target.closest("input") ||
            target.closest("textarea") ||
            target.closest("[role='button']")),
      );
      cursorEl.classList.toggle("cursor-hover", isInteractive);
      ringEl.classList.toggle("cursor-hover", isInteractive);
    };

    const onMouseLeave = () => setVisibility(false);
    const onMouseEnter = () => setVisibility(true);

    const render = () => {
      // Dot follows quickly, ring trails behind for a smooth elastic effect
      dotX += (mouseX - dotX) * 0.42;
      dotY += (mouseY - dotY) * 0.42;
      ringX += (mouseX - ringX) * 0.13;
      ringY += (mouseY - ringY) * 0.13;

      cursorEl.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Trailing ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[998] size-12 rounded-full border border-primary-glow/45 opacity-0 transition-[width,height,border-color,opacity] duration-300 ease-out [&.cursor-hover]:size-16 [&.cursor-hover]:border-primary-glow/70"
        style={{ willChange: "transform" }}
      />
      {/* Center dot */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[999] size-6 rounded-full border border-foreground/40 opacity-0 transition-[width,height,border-color,opacity] duration-150 ease-out [&.cursor-hover]:size-10 [&.cursor-hover]:border-primary-glow"
        style={{ willChange: "transform" }}
      >
        <span className="absolute inset-0 m-auto size-1.5 rounded-full bg-foreground/80" />
      </div>
    </>
  );
}

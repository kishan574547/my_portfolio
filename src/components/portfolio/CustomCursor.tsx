import { useEffect, useRef } from "react";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    let mouseX = -100;
    let mouseY = -100;
    let currentX = -100;
    let currentY = -100;
    let isVisible = false;
    let animationFrameId: number;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      const target = e.target as HTMLElement | null;
      if (target && target.closest("#certifications")) {
        isVisible = false;
        cursorEl.style.opacity = "0";
        return;
      }

      if (!isVisible) {
        isVisible = true;
        cursorEl.style.opacity = "1";
      }

      if (
        target &&
        (target.closest("a") ||
          target.closest("button") ||
          target.closest("input") ||
          target.closest("textarea") ||
          target.closest("[role='button']"))
      ) {
        cursorEl.classList.add("cursor-hover");
      } else {
        cursorEl.classList.remove("cursor-hover");
      }
    };

    const onMouseLeave = () => {
      isVisible = false;
      cursorEl.style.opacity = "0";
    };

    const onMouseEnter = () => {
      isVisible = true;
      cursorEl.style.opacity = "1";
    };

    const render = () => {
      currentX += (mouseX - currentX) * 0.45;
      currentY += (mouseY - currentY) * 0.45;
      cursorEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      animationFrameId = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[999] size-6 rounded-full border border-foreground/30 opacity-0 transition-[width,height,border-color,opacity] duration-150 ease-out [&.cursor-hover]:size-9 [&.cursor-hover]:border-primary-glow/75"
      style={{ willChange: "transform" }}
    >
      <span className="absolute inset-0 m-auto size-1 rounded-full bg-foreground/75" />
    </div>
  );
}

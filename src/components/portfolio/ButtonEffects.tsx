import { useEffect } from "react";

const MAX_PULL_PX = 6;

export function ButtonEffects() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    let activeEl: HTMLElement | null = null;

    const resetElement = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.transform = "";
    };

    const canAnimate = () => fineMq.matches && !motionMq.matches;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !canAnimate()) {
        if (activeEl) {
          resetElement(activeEl);
          activeEl = null;
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      const btn = target?.closest<HTMLElement>(".btn-magnetic") ?? null;

      if (activeEl && activeEl !== btn) {
        resetElement(activeEl);
        activeEl = null;
      }

      if (!btn || btn.hasAttribute("disabled")) return;

      activeEl = btn;
      const rect = btn.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const relX = (e.clientX - (rect.left + rect.width * 0.5)) / (rect.width * 0.5);
      const relY = (e.clientY - (rect.top + rect.height * 0.5)) / (rect.height * 0.5);

      const dx = Math.max(-MAX_PULL_PX, Math.min(MAX_PULL_PX, relX * MAX_PULL_PX));
      const dy = Math.max(-MAX_PULL_PX, Math.min(MAX_PULL_PX, relY * MAX_PULL_PX));

      btn.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
    };

    const onBlurOrLeave = () => {
      if (activeEl) {
        resetElement(activeEl);
        activeEl = null;
      }
    };

    const onPreferenceChange = () => {
      if (!canAnimate() && activeEl) {
        resetElement(activeEl);
        activeEl = null;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onBlurOrLeave);
    window.addEventListener("blur", onBlurOrLeave);
    fineMq.addEventListener("change", onPreferenceChange);
    motionMq.addEventListener("change", onPreferenceChange);

    return () => {
      if (activeEl) resetElement(activeEl);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onBlurOrLeave);
      window.removeEventListener("blur", onBlurOrLeave);
      fineMq.removeEventListener("change", onPreferenceChange);
      motionMq.removeEventListener("change", onPreferenceChange);
    };
  }, []);

  return null;
}

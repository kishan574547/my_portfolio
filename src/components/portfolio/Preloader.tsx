import { useEffect, useState } from "react";

export function Preloader() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(false);
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        const next = prev + 16;
        return next > 100 ? 100 : next;
      });
    }, 28);

    const maxTimeout = setTimeout(() => {
      setProgress(100);
    }, 420);

    return () => {
      clearInterval(interval);
      clearTimeout(maxTimeout);
    };
  }, []);

  useEffect(() => {
    if (progress < 100) return;

    const timeout1 = setTimeout(() => {
      setFading(true);
    }, 90);

    const timeout2 = setTimeout(() => {
      setVisible(false);
    }, 360);

    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, [progress]);

  const handleSkip = () => {
    setProgress(100);
    setFading(true);
    setTimeout(() => setVisible(false), 180);
  };

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      onClick={handleSkip}
      className={`fixed inset-0 z-[110] flex cursor-pointer select-none flex-col items-center justify-center bg-background px-5 transition-opacity duration-300 ease-out motion-reduce:hidden ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="grid size-24 place-items-center rounded-2xl border border-border bg-surface sm:size-28">
          <span className="font-display text-3xl font-bold tracking-[0.16em] text-foreground sm:text-4xl">
            NKR
          </span>
        </div>

        <h1 className="mt-7 font-display text-2xl font-bold tracking-[0.16em] text-foreground uppercase sm:text-4xl">
          Nellaballi Kishan Kumar
        </h1>

        <p className="mt-2.5 text-xs font-semibold tracking-[0.22em] text-primary-glow uppercase sm:text-sm">
          AI &amp; Full-Stack Developer
        </p>

        <div className="mt-8 w-64 overflow-hidden rounded-full border border-border bg-surface-2 p-0.5 sm:w-80">
          <div
            className="h-1.5 rounded-full bg-primary transition-all duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <span className="mt-3 font-mono text-xs font-medium tracking-widest text-muted-foreground">
          {progress}% {progress === 100 ? "Ready" : "Loading"}
        </span>
      </div>
    </div>
  );
}

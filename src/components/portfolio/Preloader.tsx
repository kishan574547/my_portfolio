import { useEffect, useState } from "react";

export function Preloader() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Smooth progress counter animation over ~1.2s
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        const step = Math.floor(Math.random() * 8) + 6;
        const next = prev + step;
        return next > 100 ? 100 : next;
      });
    }, 30);

    // Fallback safety timeout: guarantee preloader finishes within 1.5 seconds max
    const maxTimeout = setTimeout(() => {
      setProgress(100);
    }, 1500);

    return () => {
      clearInterval(interval);
      clearTimeout(maxTimeout);
    };
  }, []);

  useEffect(() => {
    if (progress < 100) return;

    // Hold briefly at 100%, then fade out
    const timeout1 = setTimeout(() => {
      setFading(true);
    }, 200);

    const timeout2 = setTimeout(() => {
      setVisible(false);
    }, 700);

    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, [progress]);

  const handleSkip = () => {
    setProgress(100);
    setFading(true);
    setTimeout(() => setVisible(false), 300);
  };

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] flex cursor-pointer select-none flex-col items-center justify-center bg-[#070a14] px-5 transition-all duration-700 ease-in-out ${
        fading ? "pointer-events-none opacity-0 scale-105" : "opacity-100 scale-100"
      }`}
    >
      {/* Background ambient radial glow */}
      <div
        className="pointer-events-none absolute size-[650px] rounded-full opacity-35 blur-3xl"
        style={{ background: "radial-gradient(circle, #4f46e5 0%, #06b6d4 50%, transparent 80%)" }}
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* NKR Monogram Logo Badge - Larger & Prominent */}
        <div className="relative grid size-28 place-items-center rounded-3xl border border-indigo-500/50 bg-surface/90 shadow-[0_0_50px_rgba(99,102,241,0.45)] backdrop-blur-xl sm:size-36">
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-indigo-500 via-sky-400 to-cyan-400 opacity-50 blur-md animate-pulse" />
          <span className="relative font-display text-4xl font-black tracking-widest text-transparent bg-gradient-to-r from-white via-indigo-100 to-cyan-300 bg-clip-text drop-shadow-[0_2px_14px_rgba(99,102,241,0.9)] sm:text-5xl">
            NKR
          </span>
        </div>

        {/* Full Name - Bold & Large */}
        <h1 className="mt-8 font-display text-3xl font-black tracking-[0.2em] text-white uppercase drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] sm:text-5xl">
          Nellaballi Kishan Kumar
        </h1>

        {/* Role Subtitle - Prominent & Clear */}
        <p className="mt-3 text-sm font-bold tracking-[0.25em] text-cyan-300 uppercase drop-shadow-[0_2px_12px_rgba(6,182,212,0.6)] sm:text-lg">
          AI &amp; Full-Stack Developer
        </p>

        {/* Loading Progress Bar - Wider & Sleek */}
        <div className="mt-9 w-72 overflow-hidden rounded-full border border-border/90 bg-surface-2/80 p-1 shadow-inner sm:w-96">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-indigo-500 via-sky-400 to-cyan-300 transition-all duration-150 ease-out shadow-[0_0_16px_rgba(6,182,212,0.9)] sm:h-2.5"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Percentage Counter - Larger */}
        <div className="mt-4 flex items-center gap-2">
          <span className="size-2 animate-ping rounded-full bg-cyan-400" />
          <span className="font-mono text-sm font-bold tracking-widest text-slate-200 sm:text-base">
            {progress}% {progress === 100 ? "Ready" : "Loading"}
          </span>
        </div>
      </div>
    </div>
  );
}

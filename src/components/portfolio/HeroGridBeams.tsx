import type { CSSProperties } from "react";

/**
 * Thin light beams that occasionally travel along the hero's 56px background grid lines.
 * Purely decorative: transform/opacity only, hidden for reduced-motion users.
 */
const GRID = 56;

const BEAMS: Array<{ axis: "x" | "y"; line: number; duration: number; delay: number }> = [
  { axis: "x", line: 3, duration: 9, delay: 0.6 },
  { axis: "x", line: 10, duration: 11, delay: 4.2 },
  { axis: "x", line: 6, duration: 10, delay: 7.4 },
  { axis: "y", line: 4, duration: 10, delay: 2.2 },
  { axis: "y", line: 14, duration: 12, delay: 5.6 },
  { axis: "y", line: 23, duration: 11, delay: 8.8 },
];

export function HeroGridBeams() {
  return (
    <div
      aria-hidden="true"
      data-hero-grid-beams="true"
      className="hero-beams pointer-events-none absolute inset-0 -z-10 overflow-hidden motion-reduce:hidden"
    >
      {BEAMS.map((beam, i) => (
        <span
          key={i}
          className={beam.axis === "x" ? "hero-beam-x" : "hero-beam-y"}
          style={
            {
              [beam.axis === "x" ? "top" : "left"]: `${beam.line * GRID}px`,
              animationDuration: `${beam.duration}s`,
              animationDelay: `${beam.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

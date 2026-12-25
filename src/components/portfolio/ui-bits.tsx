import type { ReactNode } from "react";

export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function TiltCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  return <div className={`relative ${className}`}>{children}</div>;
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
      <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-4 py-1.5 text-xs font-medium tracking-[0.18em] text-primary-glow uppercase">
        {eyebrow}
      </span>
      <h2 className="mt-5 text-3xl font-bold text-balance sm:text-4xl md:text-5xl">{title}</h2>
      {description ? (
        <p className="mt-4 text-base text-muted-foreground text-pretty">{description}</p>
      ) : null}
    </div>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-lg border border-border bg-surface-2/60 px-2.5 py-1 text-xs font-medium text-muted-foreground">
      {children}
    </span>
  );
}

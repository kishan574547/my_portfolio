export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Aurora gradient blobs — tinted by the active theme color */}
      <div
        className="aurora-blob absolute -top-[22%] -left-[18%] size-[58vw] rounded-full blur-[110px]"
        style={{
          background:
            "radial-gradient(circle at 40% 40%, color-mix(in oklab, var(--primary-glow) 55%, transparent), transparent 68%)",
          animation: "aurora-drift-a 28s ease-in-out infinite alternate",
        }}
      />
      <div
        className="aurora-blob absolute top-[30%] -right-[24%] size-[52vw] rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle at 60% 50%, color-mix(in oklab, var(--primary) 42%, transparent), transparent 70%)",
          animation: "aurora-drift-b 34s ease-in-out infinite alternate",
        }}
      />
      <div
        className="aurora-blob absolute -bottom-[30%] left-[22%] size-[48vw] rounded-full blur-[130px]"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--primary-glow) 30%, transparent), transparent 72%)",
          animation: "aurora-drift-c 40s ease-in-out infinite alternate",
        }}
      />

      {/* Fine grid texture */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--foreground) 1px, transparent 1px), linear-gradient(to bottom, var(--foreground) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse 90% 70% at 50% 30%, black 30%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 90% 70% at 50% 30%, black 30%, transparent 100%)",
        }}
      />

      {/* Edge vignette keeps content legible */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 100% at 50% 0%, transparent 55%, color-mix(in oklab, var(--background) 88%, transparent) 100%)",
        }}
      />
    </div>
  );
}

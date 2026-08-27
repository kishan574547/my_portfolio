import { useEffect, useState } from "react";
import { Award, X } from "lucide-react";
import { CERTIFICATES, type Certificate } from "@/data/portfolio";
import { Reveal, SectionHeading } from "./ui-bits";

export function Certifications() {
  const [active, setActive] = useState<Certificate | null>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <section id="certifications" className="relative py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            eyebrow="Credentials"
            title="Certifications & awards"
            description="Hover a card to flip it, click to view the full certificate."
          />
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CERTIFICATES.map((c, i) => (
            <Reveal key={c.title} delay={i * 60}>
              <button
                type="button"
                onClick={() => setActive(c)}
                className="group h-56 w-full [perspective:1400px]"
                aria-label={`View certificate: ${c.title}`}
              >
                <div className="relative size-full transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] group-focus-visible:[transform:rotateY(180deg)]">
                  <div className="glass-panel absolute inset-0 overflow-hidden rounded-2xl [backface-visibility:hidden]">
                    <img
                      src={c.image}
                      alt={`${c.title} certificate from ${c.issuer}`}
                      loading="lazy"
                      className="size-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-left">
                      <p className="line-clamp-2 text-sm font-semibold">{c.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{c.issuer}</p>
                    </div>
                  </div>

                  <div className="glass-panel absolute inset-0 flex flex-col justify-between rounded-2xl p-6 text-left [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <Award className="size-6 text-primary-glow" />
                    <div>
                      <p className="text-sm font-semibold text-balance">{c.title}</p>
                      <p className="mt-2 text-xs text-muted-foreground">{c.issuer}</p>
                      <p className="mt-1 text-xs text-primary-glow">{c.date}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">Click to enlarge →</span>
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setActive(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-background/90 p-5 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            aria-label="Close certificate preview"
            className="absolute top-5 right-5 inline-flex size-11 items-center justify-center rounded-xl border border-border bg-surface-2/90 text-foreground backdrop-blur shadow-lg transition-all active:scale-95"
          >
            <X className="size-5" />
          </button>
          <figure onClick={(e) => e.stopPropagation()} className="max-h-full w-full max-w-4xl">
            <img
              src={active.image}
              alt={`${active.title} certificate from ${active.issuer}`}
              className="max-h-[80vh] w-full rounded-xl border border-border object-contain"
            />
            <figcaption className="mt-3 text-center text-sm text-muted-foreground">
              {active.title} · {active.issuer} · {active.date}
            </figcaption>
          </figure>
        </div>
      ) : null}
    </section>
  );
}

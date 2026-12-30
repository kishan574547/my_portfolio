import { ArrowDown } from "lucide-react";

const MARQUEE_ITEMS = [
  "RedoraAI · Multi-Agent Assistant",
  "Python & FastAPI",
  "React & TypeScript",
  "PostgreSQL · pgvector RAG",
  "Oracle Certified GenAI 2025",
  "NPTEL IIT Kharagpur · Elite",
  "AWS Cloud Security",
  "OpenCV · YOLOv4 Vision",
  "Docker & Kubernetes",
  "9.24 / 10 CGPA · Saveetha",
];

export function HeroTechMarquee() {
  return (
    <div
      data-hero-marquee="true"
      className="mt-4 flex flex-col items-center gap-2.5 border-t border-border/50 pt-2.5 sm:mt-5 sm:flex-row sm:gap-6 xl:mt-7 2xl:mt-9"
    >
      <a
        href="#about"
        className="inline-flex shrink-0 items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:text-foreground"
      >
        <span>Scroll to explore</span>
        <ArrowDown className="size-3.5 text-primary" />
      </a>

      <div
        aria-label="Core stack and credentials"
        className="relative w-full min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      >
        {/* Animated infinite ribbon (pauses on hover, static wrap on reduced-motion) */}
        <div className="animate-marquee flex w-max items-center gap-6 hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:gap-x-4 motion-reduce:gap-y-1.5 motion-reduce:!animate-none">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1 ? "true" : undefined}
              className={`flex shrink-0 items-center gap-6 ${copy === 1 ? "motion-reduce:hidden" : ""}`}
            >
              {MARQUEE_ITEMS.map((item) => (
                <li
                  key={`${copy}-${item}`}
                  className="inline-flex items-center gap-2.5 text-xs font-medium whitespace-nowrap text-muted-foreground"
                >
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-primary/75" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}

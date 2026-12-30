import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CornerDownLeft, Sparkles, X } from "lucide-react";
import {
  CERTIFICATES,
  DATA_PROJECTS,
  FEATURED,
  PROFILE,
  PROJECTS,
  STATS,
  TECH,
} from "@/data/portfolio";
import { useScrollState } from "./ScrollContext";

interface PromptAnswer {
  title: string;
  body: string;
  sectionId: string;
  ctaLabel: string;
}

const QUICK_PROMPTS: Array<{ label: string; query: string }> = [
  { label: "RedoraAI Agent", query: "What did you build in RedoraAI?" },
  { label: "RAG & Projects", query: "Tell me about your shipped projects" },
  { label: "Tech Stack", query: "What is your core AI & full-stack stack?" },
  { label: "Hiring & Roles", query: "Are you open to placements & internships?" },
];

function resolvePortfolioAnswer(rawQuery: string): PromptAnswer {
  const q = rawQuery.toLowerCase().trim();

  if (q.includes("redora") || q.includes("executive") || q.includes("featured")) {
    return {
      title: `${FEATURED.name} — ${FEATURED.tagline}`,
      body: `${FEATURED.solution} Built solo end-to-end with ${FEATURED.stack.slice(0, 6).join(", ")} and 9+ integrated tools.`,
      sectionId: "featured",
      ctaLabel: "Explore RedoraAI",
    };
  }

  if (
    q.includes("rag") ||
    q.includes("knowledge") ||
    q.includes("pothole") ||
    q.includes("salon") ||
    q.includes("estate") ||
    q.includes("project") ||
    q.includes("work") ||
    q.includes("ship")
  ) {
    const names = PROJECTS.map((p) => p.name).join(", ");
    return {
      title: `${STATS[0]?.value ?? 5}+ Production Builds + Applied ML`,
      body: `Shipped ${names} — plus ${DATA_PROJECTS.items.map((i) => i.title).join(" and ")}.`,
      sectionId: "projects",
      ctaLabel: "View project case studies",
    };
  }

  if (
    q.includes("cert") ||
    q.includes("oracle") ||
    q.includes("aws") ||
    q.includes("nptel") ||
    q.includes("award")
  ) {
    const top = CERTIFICATES.slice(0, 3)
      .map((c) => `${c.title} (${c.issuer})`)
      .join("; ");
    return {
      title: `${CERTIFICATES.length} Verified Certifications & Awards`,
      body: `Highlights include ${top}, plus the Wisdom Path Best Student Award 2025.`,
      sectionId: "certifications",
      ctaLabel: "Browse 3D certifications",
    };
  }

  if (
    q.includes("stack") ||
    q.includes("skill") ||
    q.includes("tech") ||
    q.includes("python") ||
    q.includes("react") ||
    q.includes("fastapi") ||
    q.includes("database")
  ) {
    const langs = TECH[0]?.items.slice(0, 6).join(", ") ?? "";
    const dev = TECH[1]?.items.join(", ") ?? "";
    const db = TECH[3]?.items.join(", ") ?? "";
    return {
      title: "AI, Full-Stack & Data Engineering Stack",
      body: `Core stack: ${dev}; languages: ${langs}; data & vector stores: ${db}, pgvector, OpenCV, Scikit-learn, Docker & AWS.`,
      sectionId: "stack",
      ctaLabel: "Inspect 3D tech globe",
    };
  }

  if (
    q.includes("cgpa") ||
    q.includes("college") ||
    q.includes("education") ||
    q.includes("saveetha") ||
    q.includes("degree") ||
    q.includes("about")
  ) {
    return {
      title: "B.Tech AI & Data Science · Saveetha School of Engineering",
      body: `Third-year student in ${PROFILE.location} with a ${STATS[2]?.value ?? 9.24}/10 CGPA and Wisdom Path Best Student Award (2025).`,
      sectionId: "about",
      ctaLabel: "Read background & timeline",
    };
  }

  if (
    q.includes("hire") ||
    q.includes("hiring") ||
    q.includes("intern") ||
    q.includes("placement") ||
    q.includes("job") ||
    q.includes("role") ||
    q.includes("contact") ||
    q.includes("email") ||
    q.includes("available")
  ) {
    return {
      title: "Open to Placements & Internships",
      body: `Available for AI engineering, full-stack, and data science roles (${PROFILE.location} or remote). Reach out directly at ${PROFILE.email}.`,
      sectionId: "contact",
      ctaLabel: "Get in touch",
    };
  }

  return {
    title: `${PROFILE.name} — Portfolio Assistant`,
    body: `Third-year B.Tech AI & Data Science developer (${STATS[2]?.value ?? 9.24}/10 CGPA) building multi-agent systems (${FEATURED.name}, RAG platforms) and full-stack web apps. Open to placements & internships.`,
    sectionId: "featured",
    ctaLabel: "See featured AI system",
  };
}

export function HeroPromptBox() {
  const { scrollToSection } = useScrollState();
  const [input, setInput] = useState("");
  const [answer, setAnswer] = useState<PromptAnswer | null>(null);
  const [typedBody, setTypedBody] = useState("");
  const [reducedMotion, setReducedMotion] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (!answer) {
      setTypedBody("");
      return;
    }
    if (reducedMotion) {
      setTypedBody(answer.body);
      return;
    }

    setTypedBody("");
    let cursor = 0;
    const full = answer.body;
    timerRef.current = window.setInterval(() => {
      cursor = Math.min(full.length, cursor + 4);
      setTypedBody(full.slice(0, cursor));
      if (cursor >= full.length && timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }, 16);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [answer, reducedMotion]);

  const ask = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setInput(trimmed);
    setAnswer(resolvePortfolioAnswer(trimmed));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(input || QUICK_PROMPTS[0]!.query);
  };

  return (
    <div data-hero-prompt="true" className="mx-auto mt-3 w-full max-w-xl text-left lg:mx-0">
      <form
        onSubmit={onSubmit}
        className="group flex items-center gap-2 rounded-2xl border border-border bg-surface/85 px-3 py-1.5 shadow-sm backdrop-blur-md transition-colors focus-within:border-primary/65 focus-within:bg-surface"
      >
        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Sparkles className="size-3.5" />
        </span>
        <label htmlFor="hero-ai-prompt" className="sr-only">
          Ask about Kishan&apos;s projects, skills, or availability
        </label>
        <input
          id="hero-ai-prompt"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AI about Kishan's agents, stack, CGPA, or hiring…"
          className="min-w-0 flex-1 bg-transparent text-xs font-medium text-foreground placeholder:text-muted-foreground/80 focus:outline-none sm:text-sm"
        />
        {answer ? (
          <button
            type="button"
            onClick={() => {
              setAnswer(null);
              setInput("");
            }}
            aria-label="Clear prompt response"
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
        <button
          type="submit"
          aria-label="Ask portfolio assistant"
          className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-primary px-2.5 text-[11px] font-bold tracking-wide text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <span>Ask</span>
          <CornerDownLeft className="size-3" />
        </button>
      </form>

      {/* Quick prompt chips */}
      <div
        role="group"
        aria-label="Quick portfolio questions"
        className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 lg:justify-start"
      >
        {QUICK_PROMPTS.map((chip) => {
          const selected = input === chip.query && answer !== null;
          return (
            <button
              key={chip.label}
              type="button"
              onClick={() => ask(chip.query)}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                selected
                  ? "border-primary/50 bg-primary/15 text-primary"
                  : "border-border/80 bg-surface/65 text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Grounded instant agent response card */}
      {answer ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-2.5 rounded-2xl border border-primary/30 bg-surface/95 p-3.5 shadow-[var(--shadow-elegant)] backdrop-blur-xl"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-xs font-bold text-primary sm:text-sm">{answer.title}</p>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-foreground/90 sm:text-[13px]">
            {typedBody}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => scrollToSection(answer.sectionId)}
              className="btn-arrow-slide inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-primary transition-colors hover:text-primary-glow"
            >
              <span>{answer.ctaLabel}</span>
              <ArrowRight className="btn-arrow-icon size-3.5" />
            </button>
            <span className="font-mono text-[10px] text-muted-foreground">
              Grounded in portfolio data
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

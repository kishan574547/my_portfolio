import { ClientOnly } from "@tanstack/react-router";
import { Suspense, lazy, useEffect, useState } from "react";
import { ArrowDown, Github, Linkedin, Mail, Code2, FileText } from "lucide-react";
import { PROFILE, ROLES } from "@/data/portfolio";

const HeroScene = lazy(() => import("./HeroScene"));

function useTypewriter(words: string[]) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[index % words.length] ?? "";
    const done = !deleting && text === word;
    const empty = deleting && text === "";

    if (done) {
      const t = setTimeout(() => setDeleting(true), 1600);
      return () => clearTimeout(t);
    }
    if (empty) {
      setDeleting(false);
      setIndex((i) => (i + 1) % words.length);
      return;
    }
    const t = setTimeout(
      () => setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)),
      deleting ? 40 : 75,
    );
    return () => clearTimeout(t);
  }, [text, deleting, index, words]);

  return text;
}

const socials = [
  { href: PROFILE.github, label: "GitHub profile", icon: Github, text: "GitHub" },
  { href: PROFILE.leetcode, label: "LeetCode profile", icon: Code2, text: "LeetCode" },
  { href: PROFILE.linkedin, label: "LinkedIn profile", icon: Linkedin, text: "LinkedIn" },
];

export function Hero() {
  const typed = useTypewriter(ROLES);

  return (
    <section id="home" className="relative isolate overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-16">
      <div aria-hidden className="absolute inset-0 -z-20" style={{ background: "var(--gradient-hero)" }} />
      <div aria-hidden className="grid-fade absolute inset-0 -z-20 opacity-70" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[85vh]">
        <ClientOnly fallback={null}>
          <Suspense fallback={null}>
            <HeroScene />
          </Suspense>
        </ClientOnly>
      </div>

      <div className="mx-auto max-w-6xl px-5">
        <div className="relative mx-auto max-w-3xl text-center rounded-3xl p-6 sm:p-8 backdrop-blur-[2px] [background:radial-gradient(ellipse_at_center,rgba(8,12,28,0.7)_0%,rgba(8,12,28,0.35)_55%,transparent_85%)]">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-primary/30 bg-surface/90 px-5 py-2 text-xs font-bold text-foreground sm:text-sm backdrop-blur shadow-md">
            <span className="size-2.5 animate-pulse rounded-full bg-emerald-400" />
            Third-year B.Tech · Open to 2026 placements &amp; internships
          </span>

          <h1 className="mt-7 text-3xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-6xl md:text-7xl">
            <span className="block text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">Nellaballi</span>
            <span className="text-gradient block font-black drop-shadow-[0_4px_24px_rgba(99,102,241,0.6)]">Kishan Kumar</span>
          </h1>

          <p className="mt-4 font-display text-lg font-bold tracking-wide sm:text-3xl">
            <span className="text-gradient drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]">{typed}</span>
            <span className="ml-1 inline-block h-5 w-[2.5px] translate-y-1 animate-pulse bg-primary-glow sm:h-7" />
          </p>

          <p className="mx-auto mt-5 max-w-xl text-sm font-medium leading-relaxed text-slate-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] text-pretty sm:text-lg">
            B.Tech Artificial Intelligence &amp; Data Science student at Saveetha School of Engineering,
            building real-world AI agents, full-stack products and data solutions.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#featured"
              className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] transition-transform hover:-translate-y-0.5"
              style={{ background: "var(--gradient-primary)" }}
            >
              View my work
              <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" />
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-surface/70 px-6 py-3 text-sm font-semibold backdrop-blur transition-colors hover:bg-surface-2"
            >
              <Mail className="size-4" />
              Hire me
            </a>
            <a
              href="#about"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border px-6 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <FileText className="size-4" />
              About me
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            {socials.map((s) => (
              <a
                key={s.text}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-surface/60 px-4 py-2.5 text-sm text-muted-foreground backdrop-blur transition-all hover:-translate-y-0.5 hover:text-foreground"
              >
                <s.icon className="size-4" />
                {s.text}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

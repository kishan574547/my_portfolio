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
      <div aria-hidden className="grid-fade absolute inset-0 -z-20 opacity-70" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[85vh]">
        <ClientOnly fallback={null}>
          <Suspense fallback={null}>
            <HeroScene />
          </Suspense>
        </ClientOnly>
      </div>

      <div className="mx-auto max-w-6xl px-5">
        <div className="relative mx-auto max-w-3xl text-center rounded-3xl p-6 sm:p-8 backdrop-blur-[2px] bg-background/60">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface/90 px-5 py-2 text-xs font-bold text-foreground sm:text-sm backdrop-blur">
            <span className="size-2 rounded-full bg-emerald-400" />
            Third-year B.Tech · Open to 2026 placements &amp; internships
          </span>

          <h1 className="mt-7 text-3xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-6xl md:text-7xl">
            <span className="block text-foreground">Nellaballi</span>
            <span className="block font-black text-primary-glow">Kishan Kumar</span>
          </h1>

          <p className="mt-4 font-display text-lg font-bold tracking-wide sm:text-3xl">
            <span className="text-primary-glow">{typed}</span>
            <span className="ml-1 inline-block h-5 w-[2px] translate-y-1 bg-primary-glow sm:h-7" />
          </p>

          <p className="mx-auto mt-5 max-w-xl text-sm font-medium leading-relaxed text-slate-200 text-pretty sm:text-lg">
            B.Tech Artificial Intelligence &amp; Data Science student at Saveetha School of Engineering,
            building real-world AI agents, full-stack products and data solutions.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#featured"
              className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              View my work
              <ArrowDown className="size-4" />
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
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-surface/60 px-4 py-2.5 text-sm text-muted-foreground backdrop-blur transition-colors hover:border-primary/50 hover:text-foreground"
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

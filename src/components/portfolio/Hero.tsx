import { useEffect, useState, type CSSProperties } from "react";
import { ArrowDown, Github, Linkedin, Mail, Code2, FileText } from "lucide-react";
import { PROFILE, ROLES } from "@/data/portfolio";
import { HeroFloatingCards } from "./HeroFloatingCards";
import { HeroGridBeams } from "./HeroGridBeams";
import { HeroPromptBox } from "./HeroPromptBox";
import { HeroTechMarquee } from "./HeroTechMarquee";

/** Delay (ms) for one step of the hero load-in sequence. */
const seq = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Becomes true when the preloader starts fading out (or after a safety timeout). */
function useHeroReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const w = window as Window & { __preloaderDone?: boolean };
    if (w.__preloaderDone || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReady(true);
      return;
    }
    const onDone = () => setReady(true);
    window.addEventListener("preloader:done", onDone);
    const fallback = window.setTimeout(onDone, 2500);
    return () => {
      window.removeEventListener("preloader:done", onDone);
      window.clearTimeout(fallback);
    };
  }, []);
  return ready;
}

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
  const [photoFailed, setPhotoFailed] = useState(false);
  const ready = useHeroReady();

  return (
    <section
      id="home"
      data-hero-state={ready ? "ready" : "pending"}
      className="relative isolate flex min-h-[100svh] flex-col pt-32 pb-10 min-[900px]:pt-[96px] min-[900px]:pb-4"
    >
      <div aria-hidden className="grid-fade absolute inset-0 -z-20 opacity-55" />
      <HeroGridBeams />

      <div className="my-auto mx-auto w-full max-w-7xl px-4 sm:px-6 min-[900px]:pl-[152px]">
        <div className="mx-auto w-full max-w-6xl">
          <div
            data-shown="true"
            className="relative mx-auto grid gap-8 lg:grid-cols-5 lg:items-center"
          >
            {/* Left: Content */}
            <div className="lg:col-span-3 text-center lg:text-left">
              <div className="hero-seq" style={seq(0)}>
                <span className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface/90 px-4 py-1.5 text-xs font-bold text-foreground sm:text-[13px] backdrop-blur">
                  <span className="size-2 rounded-full bg-emerald-400" />
                  Third-year B.Tech · Open to placements &amp; internships
                </span>
              </div>

              <h1 className="mt-3.5 text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl xl:text-[3.5rem] 2xl:text-6xl">
                <span className="hero-line">
                  <span className="text-foreground" style={seq(120)}>
                    Nellaballi
                  </span>
                </span>
                <span className="hero-line">
                  <span className="font-black text-primary" style={seq(230)}>
                    Kishan Kumar
                  </span>
                </span>
              </h1>

              <p
                className="hero-seq mt-2.5 font-display text-lg font-bold tracking-wide sm:text-2xl"
                style={seq(400)}
              >
                <span className="text-primary">{typed}</span>
                <span className="ml-1 inline-block h-5 w-[2px] translate-y-1 bg-primary sm:h-6" />
              </p>

              <p
                className="hero-seq mx-auto mt-2 max-w-xl text-sm font-medium leading-relaxed text-foreground/85 text-pretty sm:text-base lg:mx-0"
                style={seq(480)}
              >
                B.Tech Artificial Intelligence &amp; Data Science student at Saveetha School of
                Engineering, building real-world AI agents, full-stack products and data solutions.
              </p>

              <div className="hero-seq" style={seq(540)}>
                <HeroPromptBox />
              </div>

              <div
                className="hero-seq mt-3.5 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start"
                style={seq(610)}
              >
                <a
                  href="#featured"
                  className="btn-magnetic btn-shine btn-arrow-slide group inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  View my work
                  <ArrowDown className="btn-arrow-icon size-4" />
                </a>
                <a
                  href="#contact"
                  className="btn-magnetic inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-border bg-surface/85 px-5 py-2 text-sm font-semibold backdrop-blur transition-colors hover:bg-surface-2"
                >
                  <Mail className="size-4" />
                  Hire me
                </a>
                <a
                  href="#about"
                  className="btn-magnetic inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-border bg-surface/65 px-5 py-2 text-sm font-semibold text-muted-foreground backdrop-blur transition-colors hover:text-foreground"
                >
                  <FileText className="size-4" />
                  About me
                </a>
              </div>

              <div
                className="hero-seq mt-2.5 flex flex-wrap items-center justify-center gap-2 lg:justify-start"
                style={seq(680)}
              >
                {socials.map((s) => (
                  <a
                    key={s.text}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="inline-flex min-h-[36px] items-center justify-center gap-2 rounded-xl border border-border bg-surface/75 px-3.5 py-1.5 text-xs text-muted-foreground backdrop-blur transition-colors hover:border-primary/50 hover:text-foreground sm:text-sm"
                  >
                    <s.icon className="size-4" />
                    {s.text}
                  </a>
                ))}
              </div>
            </div>

            {/* Right: Profile Photo */}
            <div className="lg:col-span-2 relative flex flex-col items-center gap-2.5">
              <div className="hero-seq-fade pointer-events-none absolute inset-0" style={seq(900)}>
                <HeroFloatingCards />
              </div>
              <span
                className="hero-seq inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-[10px] font-semibold tracking-wide text-white uppercase backdrop-blur"
                style={seq(520)}
              >
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Open to work
              </span>
              <div
                className="hero-photo-in relative aspect-square w-full max-w-[260px] overflow-hidden rounded-full border-4 border-border bg-surface-2 shadow-[var(--shadow-elegant)] sm:max-w-[300px] lg:max-w-[262px] 2xl:max-w-[290px]"
                style={seq(260)}
              >
                {photoFailed ? (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/25 via-surface-2 to-primary-glow/15">
                    <span className="font-display text-6xl font-bold text-primary-glow">KK</span>
                  </div>
                ) : (
                  <img
                    src="/KIshan pic.jpg"
                    alt={PROFILE.name}
                    loading="eager"
                    onError={() => setPhotoFailed(true)}
                    className="size-full object-cover object-top"
                  />
                )}
              </div>
              <div className="hero-seq text-center lg:text-right" style={seq(680)}>
                <p className="text-base font-semibold text-foreground sm:text-lg">{PROFILE.name}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  AI &amp; Full-Stack Developer
                </p>
              </div>
            </div>
          </div>

          {/* Bottom edge-faded tech & credential marquee + scroll prompt */}
          <div className="hero-seq" style={seq(760)}>
            <HeroTechMarquee />
          </div>
        </div>
      </div>
    </section>
  );
}

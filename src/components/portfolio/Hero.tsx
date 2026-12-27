import { useEffect, useState } from "react";
import { ArrowDown, Github, Linkedin, Mail, Code2, FileText } from "lucide-react";
import { PROFILE, ROLES } from "@/data/portfolio";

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

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[96svh] flex-col pt-32 pb-16 min-[900px]:pt-28 min-[900px]:pb-20"
    >
      <div aria-hidden className="grid-fade absolute inset-0 -z-20 opacity-55" />

      <div className="my-auto mx-auto w-full max-w-7xl px-4 sm:px-6 min-[900px]:pl-[152px]">
        <div className="mx-auto w-full max-w-6xl">
          <div
            data-shown="true"
            className="relative mx-auto grid gap-8 lg:grid-cols-5 lg:items-center"
          >
            {/* Left: Content */}
            <div className="lg:col-span-3 text-center lg:text-left">
              <span className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface/90 px-5 py-2 text-xs font-bold text-foreground sm:text-sm backdrop-blur">
                <span className="size-2 rounded-full bg-emerald-400" />
                Third-year B.Tech · Open to 2027 placements &amp; internships
              </span>

              <h1 className="mt-7 text-4xl leading-[1.06] font-extrabold tracking-tight text-balance sm:text-6xl md:text-7xl">
                <span className="block text-foreground">Nellaballi</span>
                <span className="block font-black text-primary">Kishan Kumar</span>
              </h1>

              <p className="mt-5 font-display text-lg font-bold tracking-wide sm:text-3xl">
                <span className="text-primary">{typed}</span>
                <span className="ml-1 inline-block h-5 w-[2px] translate-y-1 bg-primary sm:h-7" />
              </p>

              <p className="mx-auto mt-5 max-w-xl text-sm font-medium leading-relaxed text-foreground/85 text-pretty sm:text-lg lg:mx-0">
                B.Tech Artificial Intelligence &amp; Data Science student at Saveetha School of
                Engineering, building real-world AI agents, full-stack products and data solutions.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <a
                  href="#featured"
                  className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  View my work
                  <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-surface/85 px-6 py-3 text-sm font-semibold backdrop-blur transition-colors hover:bg-surface-2"
                >
                  <Mail className="size-4" />
                  Hire me
                </a>
                <a
                  href="#about"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-surface/65 px-6 py-3 text-sm font-semibold text-muted-foreground backdrop-blur transition-colors hover:text-foreground"
                >
                  <FileText className="size-4" />
                  About me
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
                {socials.map((s) => (
                  <a
                    key={s.text}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-surface/75 px-4 py-2.5 text-sm text-muted-foreground backdrop-blur transition-colors hover:border-primary/50 hover:text-foreground"
                  >
                    <s.icon className="size-4" />
                    {s.text}
                  </a>
                ))}
              </div>

              <div className="mt-10 hidden sm:flex justify-center lg:justify-start">
                <a
                  href="#about"
                  className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-muted-foreground/80 uppercase transition-colors hover:text-foreground"
                >
                  <span>Scroll to explore</span>
                  <ArrowDown className="size-3.5" />
                </a>
              </div>
            </div>

            {/* Right: Profile Photo */}
            <div className="lg:col-span-2 flex flex-col items-center gap-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-white uppercase backdrop-blur">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Open to work
              </span>
              <div className="relative aspect-square w-full max-w-[380px] overflow-hidden rounded-full border-4 border-border bg-surface-2 shadow-[var(--shadow-elegant)]">
                {photoFailed ? (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/25 via-surface-2 to-primary-glow/15">
                    <span className="font-display text-6xl font-bold text-primary-glow">KK</span>
                  </div>
                ) : (
                  <img
                    src={import.meta.env.VITE_PROFILE_PHOTO_URL || "/KIshan pic.jpg"}
                    alt={PROFILE.name}
                    loading="eager"
                    onError={() => setPhotoFailed(true)}
                    className="size-full object-cover object-top"
                  />
                )}
              </div>
              <div className="text-center lg:text-right">
                <p className="text-base font-semibold text-foreground sm:text-lg">{PROFILE.name}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">AI &amp; Full-Stack Developer</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

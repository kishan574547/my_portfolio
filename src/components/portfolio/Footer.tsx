import { Github, Linkedin, Code2, Mail } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

export function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-5 sm:flex-row">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {PROFILE.name}. Built with React, Three.js &amp; Tailwind.
        </p>
        <div className="flex items-center gap-2">
          {[
            { href: PROFILE.github, icon: Github, label: "GitHub" },
            { href: PROFILE.linkedin, icon: Linkedin, label: "LinkedIn" },
            { href: PROFILE.leetcode, icon: Code2, label: "LeetCode" },
            { href: `mailto:${PROFILE.email}`, icon: Mail, label: "Email" },
          ].map((s) => (
            <a
              key={s.label}
              href={s.href}
              aria-label={s.label}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-surface-2/60 text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:text-foreground"
            >
              <s.icon className="size-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

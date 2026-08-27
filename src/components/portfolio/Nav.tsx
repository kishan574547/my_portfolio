import { useEffect, useState } from "react";
import { Menu, X, Palette } from "lucide-react";
import { ThemeCustomizer, initTheme } from "./ThemeCustomizer";

const links = [
  { href: "#about", label: "About" },
  { href: "#stack", label: "Stack" },
  { href: "#featured", label: "Featured" },
  { href: "#projects", label: "Projects" },
  { href: "#certifications", label: "Certifications" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);

  useEffect(() => {
    initTheme();
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? "border-b border-border bg-background/85 backdrop-blur-xl shadow-lg" : "border-b border-transparent"
        }`}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:py-5">
          <a href="#home" className="flex items-center gap-3 group">
            <span
              className="grid size-11 sm:size-12 place-items-center rounded-2xl text-base sm:text-lg font-black text-primary-foreground shadow-md transition-transform group-hover:scale-105"
              style={{ background: "var(--gradient-primary)" }}
            >
              NK
            </span>
            <span className="hidden font-display leading-tight sm:block">
              <span className="block text-base sm:text-lg font-bold text-foreground group-hover:text-primary-glow transition-colors">
                Nellaballi Kishan Kumar
              </span>
              <span className="block text-xs sm:text-sm font-medium text-muted-foreground">
                AI &amp; Full-Stack Developer
              </span>
            </span>
          </a>

          <div className="hidden items-center gap-2 lg:gap-3 md:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-2xl px-4 py-2.5 text-base font-semibold text-foreground/80 transition-all hover:bg-primary/10 hover:text-primary-glow hover:scale-105 active:scale-95"
              >
                {l.label}
              </a>
            ))}

            {/* Themes Button beside Contact */}
            <button
              type="button"
              onClick={() => setThemeOpen(true)}
              title="Theme Customizer"
              className="inline-flex items-center gap-2 rounded-2xl border border-primary/40 bg-primary/10 px-4 py-2.5 text-base font-bold text-primary-glow transition-all hover:bg-primary hover:text-white hover:scale-105 active:scale-95 shadow-sm cursor-pointer ml-1"
            >
              <Palette className="size-5" />
              <span>Themes</span>
            </button>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            {/* Mobile Themes Button */}
            <button
              type="button"
              onClick={() => setThemeOpen(true)}
              title="Theme Customizer"
              className="inline-flex size-12 items-center justify-center rounded-2xl border border-primary/40 bg-primary/10 text-primary-glow backdrop-blur transition-all active:scale-95"
            >
              <Palette className="size-6" />
            </button>

            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex size-12 items-center justify-center rounded-2xl border border-border bg-surface-2/80 text-foreground backdrop-blur transition-all active:scale-95"
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </nav>

        {open ? (
          <div className="border-t border-border/80 bg-background/95 px-6 py-5 backdrop-blur-2xl md:hidden shadow-2xl animate-in slide-in-from-top-2 duration-200">
            <div className="flex flex-col space-y-2">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[48px] items-center rounded-2xl px-5 py-3 text-lg font-semibold text-foreground/80 transition-colors hover:bg-primary/10 hover:text-primary-glow active:bg-surface-2"
                >
                  {l.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setThemeOpen(true);
                }}
                className="flex min-h-[48px] items-center gap-3 rounded-2xl bg-primary/10 px-5 py-3 text-lg font-bold text-primary-glow transition-colors hover:bg-primary hover:text-white"
              >
                <Palette className="size-5" />
                Theme Customizer
              </button>
            </div>
          </div>
        ) : null}
      </header>

      {/* Theme Customizer Drawer */}
      <ThemeCustomizer isOpen={themeOpen} onClose={() => setThemeOpen(false)} />
    </>
  );
}


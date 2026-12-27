import { useEffect, useState } from "react";
import { Menu, X, Palette, Sun, Moon } from "lucide-react";
import { PORTFOLIO_SECTIONS, useScrollState } from "./ScrollContext";
import {
  ThemeCustomizer,
  applyColorMode,
  getSavedColorMode,
  initTheme,
  type ColorMode,
} from "./ThemeCustomizer";

const links = [
  { href: "#about", label: "About" },
  { href: "#stack", label: "Stack" },
  { href: "#featured", label: "Featured" },
  { href: "#projects", label: "Projects" },
  { href: "#certifications", label: "Certifications" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  const { activeSectionIndex, isScrolled, scrollToSection } = useScrollState();
  const [open, setOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [colorMode, setColorMode] = useState<ColorMode>(() => getSavedColorMode());

  const scrolled = isScrolled;

  useEffect(() => {
    initTheme();
    setColorMode(getSavedColorMode());
    const onModeSync = (e: Event) => {
      const ce = e as CustomEvent<{ mode?: ColorMode }>;
      if (ce.detail?.mode) setColorMode(ce.detail.mode);
    };
    window.addEventListener("color-mode-changed", onModeSync);
    return () => {
      window.removeEventListener("color-mode-changed", onModeSync);
    };
  }, []);

  const toggleColorMode = () => {
    const next: ColorMode = colorMode === "dark" ? "light" : "dark";
    setColorMode(next);
    applyColorMode(next);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-border bg-background/85 backdrop-blur-xl shadow-lg"
            : "border-b border-transparent"
        }`}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-4 sm:px-6 sm:py-5">
          <a href="#home" className="flex shrink-0 items-center gap-3 group">
            <span className="grid size-11 sm:size-12 place-items-center rounded-2xl bg-primary text-base sm:text-lg font-black text-primary-foreground shadow-sm transition-colors group-hover:bg-primary/90">
              NK
            </span>
            <span className="hidden font-display leading-tight xl:block">
              <span className="block whitespace-nowrap text-lg font-bold text-foreground group-hover:text-primary-glow transition-colors">
                Nellaballi Kishan Kumar
              </span>
              <span className="block whitespace-nowrap text-sm font-medium text-muted-foreground">
                AI &amp; Full-Stack Developer
              </span>
            </span>
          </a>

          <div className="hidden items-center gap-1 lg:gap-1.5 xl:gap-2.5 md:flex">
            {links.map((l) => {
              const activeId = PORTFOLIO_SECTIONS[activeSectionIndex]?.id;
              const isCurrent = `#${activeId}` === l.href;
              return (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(l.href);
                  }}
                  className={`whitespace-nowrap rounded-2xl px-2.5 py-2 text-sm font-semibold transition-colors lg:px-3 xl:px-4 xl:py-2.5 xl:text-base ${
                    isCurrent
                      ? "bg-primary/15 text-primary-glow"
                      : "text-foreground/80 hover:bg-primary/10 hover:text-primary-glow"
                  }`}
                >
                  {l.label}
                </a>
              );
            })}

            {/* Light/Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleColorMode}
              aria-label={`Switch to ${colorMode === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${colorMode === "dark" ? "light" : "dark"} mode`}
              className="inline-flex size-11 items-center justify-center rounded-2xl border border-border bg-surface-2/60 text-foreground/85 transition-colors hover:border-primary/50 hover:text-primary-glow cursor-pointer ml-1"
            >
              {colorMode === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            {/* Themes Button beside Contact */}
            <button
              type="button"
              onClick={() => setThemeOpen(true)}
              title="Theme Customizer"
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-primary/40 bg-primary/10 px-3.5 py-2 text-sm font-bold text-primary-glow transition-colors hover:bg-primary hover:text-white cursor-pointer xl:px-4 xl:py-2.5 xl:text-base"
            >
              <Palette className="size-4 xl:size-5" />
              <span>Themes</span>
            </button>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            {/* Mobile Light/Dark Toggle */}
            <button
              type="button"
              onClick={toggleColorMode}
              aria-label={`Switch to ${colorMode === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${colorMode === "dark" ? "light" : "dark"} mode`}
              className="inline-flex size-12 items-center justify-center rounded-2xl border border-border bg-surface-2/80 text-foreground backdrop-blur transition-colors"
            >
              {colorMode === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </button>

            {/* Mobile Themes Button */}
            <button
              type="button"
              onClick={() => setThemeOpen(true)}
              title="Theme Customizer"
              className="inline-flex size-12 items-center justify-center rounded-2xl border border-primary/40 bg-primary/10 text-primary-glow backdrop-blur transition-colors"
            >
              <Palette className="size-6" />
            </button>

            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex size-12 items-center justify-center rounded-2xl border border-border bg-surface-2/80 text-foreground backdrop-blur transition-colors"
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </nav>

        {open ? (
          <div className="border-t border-border/80 bg-background/95 px-6 py-5 backdrop-blur-2xl md:hidden shadow-2xl">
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

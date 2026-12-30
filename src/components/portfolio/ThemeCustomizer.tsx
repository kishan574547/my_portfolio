import { useEffect, useState } from "react";
import { Settings, X, RotateCcw, Check, Sun, Moon } from "lucide-react";

export interface ThemeOption {
  id: string;
  name: string;
  primary: string;
  primaryGlow: string;
  previewHex: string;
}

export const THEMES: ThemeOption[] = [
  {
    id: "default-gold",
    name: "Default Gold",
    primary: "oklch(0.75 0.18 85)",
    primaryGlow: "oklch(0.85 0.16 80)",
    previewHex: "#EAB308",
  },
  {
    id: "ocean-blue",
    name: "Ocean Blue",
    primary: "oklch(0.65 0.22 245)",
    primaryGlow: "oklch(0.78 0.18 220)",
    previewHex: "#0EA5E9",
  },
  {
    id: "rose-pink",
    name: "Rose Pink",
    primary: "oklch(0.65 0.24 350)",
    primaryGlow: "oklch(0.80 0.18 340)",
    previewHex: "#F43F5E",
  },
  {
    id: "emerald-green",
    name: "Emerald Green",
    primary: "oklch(0.70 0.20 160)",
    primaryGlow: "oklch(0.82 0.18 150)",
    previewHex: "#10B981",
  },
  {
    id: "royal-purple",
    name: "Royal Purple",
    primary: "oklch(0.55 0.23 274)",
    primaryGlow: "oklch(0.72 0.17 268)",
    previewHex: "#8B5CF6",
  },
  {
    id: "sunset-orange",
    name: "Sunset Orange",
    primary: "oklch(0.68 0.22 45)",
    primaryGlow: "oklch(0.80 0.18 55)",
    previewHex: "#F97316",
  },
  {
    id: "cyan-neon",
    name: "Cyan Neon",
    primary: "oklch(0.75 0.20 195)",
    primaryGlow: "oklch(0.85 0.15 190)",
    previewHex: "#06B6D4",
  },
  {
    id: "cherry-red",
    name: "Cherry Red",
    primary: "oklch(0.62 0.22 25)",
    primaryGlow: "oklch(0.75 0.19 20)",
    previewHex: "#EF4444",
  },
];

const DEFAULT_THEME_ID = "default-gold";
const DEFAULT_THEME: ThemeOption = THEMES[0] ?? {
  id: "default-gold",
  name: "Default Gold",
  primary: "oklch(0.75 0.18 85)",
  primaryGlow: "oklch(0.85 0.16 80)",
  previewHex: "#EAB308",
};

export function applyTheme(theme: ThemeOption) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  root.style.setProperty("--primary", theme.primary);
  root.style.setProperty("--primary-glow", theme.primaryGlow);
  root.style.setProperty("--color-primary", theme.primary);
  root.style.setProperty("--color-primary-glow", theme.primaryGlow);
  root.style.setProperty("--sidebar-primary", theme.primary);
  root.style.setProperty("--ring", theme.primaryGlow);
  root.style.setProperty("--theme-hex", theme.previewHex);

  root.style.setProperty("--gradient-primary", theme.primary);
  root.style.setProperty("--gradient-hero", "none");
  root.style.setProperty("--shadow-glow", "none");

  // Dispatch custom window event so 3D scenes and dynamic components update immediately
  window.dispatchEvent(new CustomEvent("theme-changed", { detail: theme }));

  localStorage.setItem("portfolio_theme", theme.id);
}

const MODE_STORAGE_KEY = "portfolio_color_mode";

export type ColorMode = "dark" | "light";

export function applyColorMode(mode: ColorMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", mode);
  root.classList.toggle("dark", mode === "dark");
  localStorage.setItem(MODE_STORAGE_KEY, mode);
  window.dispatchEvent(new CustomEvent("color-mode-changed", { detail: { mode } }));
}

export function getSavedColorMode(): ColorMode {
  if (typeof window === "undefined") return "light";
  const saved = localStorage.getItem(MODE_STORAGE_KEY);
  return saved === "dark" ? "dark" : "light";
}

export function initTheme() {
  if (typeof window === "undefined") return;
  applyColorMode(getSavedColorMode());
  const savedId = localStorage.getItem("portfolio_theme");
  const found = THEMES.find((t) => t.id === savedId);
  applyTheme(found ?? DEFAULT_THEME);
}

interface ThemeCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ThemeCustomizer({ isOpen, onClose }: ThemeCustomizerProps) {
  const [activeThemeId, setActiveThemeId] = useState<string>(() => {
    if (typeof window === "undefined") return DEFAULT_THEME_ID;
    return localStorage.getItem("portfolio_theme") || DEFAULT_THEME_ID;
  });
  const [colorMode, setColorMode] = useState<ColorMode>(() => getSavedColorMode());

  useEffect(() => {
    initTheme();
    const savedId = localStorage.getItem("portfolio_theme") || DEFAULT_THEME_ID;
    setActiveThemeId(savedId);
    setColorMode(getSavedColorMode());

    const onModeSync = (e: Event) => {
      const ce = e as CustomEvent<{ mode?: ColorMode }>;
      if (ce.detail?.mode) setColorMode(ce.detail.mode);
    };
    window.addEventListener("color-mode-changed", onModeSync);
    return () => window.removeEventListener("color-mode-changed", onModeSync);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const handleSelectTheme = (theme: ThemeOption) => {
    setActiveThemeId(theme.id);
    applyTheme(theme);
  };

  const handleModeToggle = (mode: ColorMode) => {
    setColorMode(mode);
    applyColorMode(mode);
  };

  const handleReset = () => {
    const defaultTheme = THEMES.find((t) => t.id === DEFAULT_THEME_ID) ?? DEFAULT_THEME;
    setActiveThemeId(DEFAULT_THEME_ID);
    applyTheme(defaultTheme);
    handleModeToggle("light");
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Slide-out Drawer Panel */}
      <div
        data-theme-drawer="true"
        className="fixed right-0 top-0 bottom-0 z-[100] w-full max-w-xs sm:max-w-md bg-background/95 backdrop-blur-2xl border-l border-border/80 p-6 shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300"
      >
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-5 border-b border-border/60">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary-glow border border-primary/30">
                <Settings className="size-5" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-foreground">Theme Customizer</h3>
                <p className="text-xs text-muted-foreground">Personalize your experience</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close theme customizer"
              onClick={onClose}
              className="grid size-9 place-items-center rounded-xl border border-border bg-surface-2/60 text-muted-foreground hover:text-foreground hover:bg-surface-2 transition-colors cursor-pointer"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Color Appearance Mode */}
          <div className="mt-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
              Appearance
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleModeToggle("dark")}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                  colorMode === "dark"
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border/80 bg-surface-2/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                <Moon className="size-4" />
                Dark
              </button>
              <button
                type="button"
                onClick={() => handleModeToggle("light")}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                  colorMode === "light"
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border/80 bg-surface-2/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                <Sun className="size-4" />
                Light
              </button>
            </div>
          </div>

          {/* Color Themes Grid */}
          <div className="mt-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3.5">
              Color Themes
            </h4>
            <div className="grid grid-cols-2 gap-3">
              {THEMES.map((theme) => {
                const isActive = activeThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => handleSelectTheme(theme)}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-colors p-3 cursor-pointer ${
                      isActive
                        ? "border-primary bg-surface-2/90 ring-1 ring-primary/40"
                        : "border-border/80 bg-surface-2/40 hover:border-primary/50 hover:bg-surface-2/70"
                    }`}
                  >
                    {/* Color Preview Bar */}
                    <div className="flex h-8 w-full rounded-xl overflow-hidden mb-2.5 border border-border/40">
                      <div className="w-2/3 bg-[#0c0e1e]" />
                      <div className="w-1/3" style={{ backgroundColor: theme.previewHex }} />
                    </div>

                    {/* Label & Active Dot */}
                    <div className="flex items-center justify-between min-w-0">
                      <span className="truncate text-xs font-bold text-foreground group-hover:text-primary-glow transition-colors">
                        {theme.name}
                      </span>
                      {isActive && (
                        <span
                          className="size-2 rounded-full shrink-0"
                          style={{ backgroundColor: theme.previewHex }}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent Colors Palette */}
          <div className="mt-7">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3.5">
              Accent Color
            </h4>
            <div className="flex items-center gap-3 flex-wrap">
              {THEMES.map((theme) => {
                const isActive = activeThemeId === theme.id;
                return (
                  <button
                    key={`circle-${theme.id}`}
                    onClick={() => handleSelectTheme(theme)}
                    aria-label={`Select ${theme.name}`}
                    title={theme.name}
                    className={`relative size-8 rounded-full transition-colors flex items-center justify-center cursor-pointer ${
                      isActive
                        ? "ring-2 ring-white ring-offset-2 ring-offset-background"
                        : "opacity-85 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: theme.previewHex }}
                  >
                    {isActive && <Check className="size-4 text-white drop-shadow" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Reset Button */}
        <div className="pt-5 mt-6 border-t border-border/60">
          <button
            onClick={handleReset}
            className="w-full flex items-center justify-center gap-2 rounded-2xl border border-border/80 bg-surface-2/60 px-4 py-3 text-xs font-bold text-foreground transition-all hover:bg-surface-2 hover:border-primary/40 cursor-pointer"
          >
            <RotateCcw className="size-4" />
            Reset to Default
          </button>
        </div>
      </div>
    </>
  );
}

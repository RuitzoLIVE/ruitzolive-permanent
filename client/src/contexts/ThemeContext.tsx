import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Theme = "light" | "dark";

export interface PaletteColors {
  background: string;
  surface: string;
  text: string;
  accent: string;
}

export interface SavedPalette {
  id: string;
  name: string;
  palette: PaletteColors;
}

type PalettesByTheme = Partial<Record<Theme, PaletteColors>>;

export interface ThemeContextType {
  theme: Theme;
  palette: PaletteColors;
  switchable: boolean;
  isCustomPalette: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setPalette: (palette: PaletteColors) => void;
  resetPalette: () => void;
  savedPalettes: SavedPalette[];
  savePalettePreset: (name: string, palette: PaletteColors) => void;
  deletePalettePreset: (id: string) => void;
}

const defaultPalettes: Record<Theme, PaletteColors> = {
  dark: { background: "#101010", surface: "#1C1C1C", text: "#F3F0E8", accent: "#C7FF2F" },
  light: { background: "#F3F0E8", surface: "#FFFFFF", text: "#171717", accent: "#A00032" },
};

const APPEARANCE_STORAGE_KEY = "ruitzolive.appearance.v1";
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  switchable?: boolean;
}

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

function isPalette(value: unknown): value is PaletteColors {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return ["background", "surface", "text", "accent"].every(key => typeof candidate[key] === "string" && /^#[0-9A-Fa-f]{6}$/.test(candidate[key] as string));
}

function relativeLuminance(hex: string) {
  const channels = [1, 3, 5].map(offset => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const [red, green, blue] = channels.map(channel => channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(first: string, second: string) {
  const [light, dark] = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

function getDerivedTokens(palette: PaletteColors) {
  const onAccent = contrastRatio(palette.background, palette.accent) >= contrastRatio(palette.text, palette.accent)
    ? palette.background
    : palette.text;

  return {
    "--paper-deep": `color-mix(in srgb, ${palette.text} 78%, ${palette.background})`,
    "--muted": `color-mix(in srgb, ${palette.text} 54%, ${palette.background})`,
    "--reverse-muted": `color-mix(in srgb, ${palette.background} 58%, ${palette.text})`,
    "--line": `color-mix(in srgb, ${palette.text} 20%, transparent)`,
    "--reverse-line": `color-mix(in srgb, ${palette.background} 18%, transparent)`,
    "--surface-dark": `color-mix(in srgb, ${palette.background} 88%, ${palette.surface})`,
    "--surface-dark-raised": `color-mix(in srgb, ${palette.surface} 86%, ${palette.text})`,
    "--surface-light": `color-mix(in srgb, ${palette.text} 94%, ${palette.surface})`,
    "--surface-light-muted": `color-mix(in srgb, ${palette.text} 86%, ${palette.surface})`,
    "--ink-overlay": `color-mix(in srgb, ${palette.background} 88%, transparent)`,
    "--accent-wash": `color-mix(in srgb, ${palette.accent} 11%, transparent)`,
    "--accent-glow": `color-mix(in srgb, ${palette.accent} 26%, transparent)`,
    "--on-accent": onAccent,
  };
}

function readStoredPreferences(defaultTheme: Theme) {
  if (typeof window === "undefined") return { theme: defaultTheme, palettes: {} as PalettesByTheme, savedPalettes: [] as SavedPalette[] };

  try {
    const stored = JSON.parse(window.localStorage.getItem(APPEARANCE_STORAGE_KEY) || "{}");
    const legacyTheme = window.localStorage.getItem("theme");
    const theme = isTheme(stored.theme) ? stored.theme : isTheme(legacyTheme) ? legacyTheme : defaultTheme;
    const palettes: PalettesByTheme = {};
    if (isPalette(stored.palettes?.dark)) palettes.dark = stored.palettes.dark;
    if (isPalette(stored.palettes?.light)) palettes.light = stored.palettes.light;
    const savedPalettes = Array.isArray(stored.savedPalettes)
      ? stored.savedPalettes.filter((item: unknown): item is SavedPalette => {
        if (!item || typeof item !== "object") return false;
        const candidate = item as Record<string, unknown>;
        return typeof candidate.id === "string" && typeof candidate.name === "string" && isPalette(candidate.palette);
      }).slice(0, 12)
      : [];
    return { theme, palettes, savedPalettes };
  } catch {
    return { theme: defaultTheme, palettes: {} as PalettesByTheme, savedPalettes: [] as SavedPalette[] };
  }
}

export function ThemeProvider({ children, defaultTheme = "dark", switchable = true }: ThemeProviderProps) {
  const initial = useMemo(() => readStoredPreferences(defaultTheme), [defaultTheme]);
  const [theme, setThemeState] = useState<Theme>(initial.theme);
  const [customPalettes, setCustomPalettes] = useState<PalettesByTheme>(initial.palettes);
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>(initial.savedPalettes);
  const palette = customPalettes[theme] ?? defaultPalettes[theme];

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");
    root.style.setProperty("--ink", palette.background);
    root.style.setProperty("--ink-soft", palette.surface);
    root.style.setProperty("--paper", palette.text);
    root.style.setProperty("--lime", palette.accent);
    Object.entries(getDerivedTokens(palette)).forEach(([name, value]) => root.style.setProperty(name, value));

    if (switchable) {
      window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify({ theme, palettes: customPalettes, savedPalettes }));
      window.localStorage.setItem("theme", theme);
    }
  }, [customPalettes, palette, savedPalettes, switchable, theme]);

  const setTheme = (nextTheme: Theme) => {
    if (switchable) setThemeState(nextTheme);
  };

  const toggleTheme = () => {
    if (switchable) setThemeState(current => current === "light" ? "dark" : "light");
  };

  const setPalette = (nextPalette: PaletteColors) => {
    if (!switchable) return;
    setCustomPalettes(current => ({ ...current, [theme]: nextPalette }));
  };

  const resetPalette = () => {
    if (!switchable) return;
    setCustomPalettes(current => {
      const next = { ...current };
      delete next[theme];
      return next;
    });
  };

  const savePalettePreset = (name: string, nextPalette: PaletteColors) => {
    if (!switchable) return;
    const cleanName = name.trim().slice(0, 40);
    if (!cleanName) return;
    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "palette";
    const id = `${Date.now()}-${slug}`;
    setSavedPalettes(current => [{ id, name: cleanName, palette: nextPalette }, ...current].slice(0, 12));
  };

  const deletePalettePreset = (id: string) => {
    if (!switchable) return;
    setSavedPalettes(current => current.filter(item => item.id !== id));
  };

  return (
    <ThemeContext.Provider value={{
      theme,
      palette,
      switchable,
      isCustomPalette: Boolean(customPalettes[theme]),
      setTheme,
      toggleTheme,
      setPalette,
      resetPalette,
      savedPalettes,
      savePalettePreset,
      deletePalettePreset,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}

export function useOptionalTheme() {
  return useContext(ThemeContext);
}

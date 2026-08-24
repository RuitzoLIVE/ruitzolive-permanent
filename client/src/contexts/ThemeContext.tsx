import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Theme = "light" | "dark";

export interface PaletteColors {
  background: string;
  surface: string;
  text: string;
  accent: string;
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

function readStoredPreferences(defaultTheme: Theme) {
  if (typeof window === "undefined") return { theme: defaultTheme, palettes: {} as PalettesByTheme };

  try {
    const stored = JSON.parse(window.localStorage.getItem(APPEARANCE_STORAGE_KEY) || "{}");
    const legacyTheme = window.localStorage.getItem("theme");
    const theme = isTheme(stored.theme) ? stored.theme : isTheme(legacyTheme) ? legacyTheme : defaultTheme;
    const palettes: PalettesByTheme = {};
    if (isPalette(stored.palettes?.dark)) palettes.dark = stored.palettes.dark;
    if (isPalette(stored.palettes?.light)) palettes.light = stored.palettes.light;
    return { theme, palettes };
  } catch {
    return { theme: defaultTheme, palettes: {} as PalettesByTheme };
  }
}

export function ThemeProvider({ children, defaultTheme = "dark", switchable = true }: ThemeProviderProps) {
  const initial = useMemo(() => readStoredPreferences(defaultTheme), [defaultTheme]);
  const [theme, setThemeState] = useState<Theme>(initial.theme);
  const [customPalettes, setCustomPalettes] = useState<PalettesByTheme>(initial.palettes);
  const palette = customPalettes[theme] ?? defaultPalettes[theme];

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");
    root.style.setProperty("--ink", palette.background);
    root.style.setProperty("--ink-soft", palette.surface);
    root.style.setProperty("--paper", palette.text);
    root.style.setProperty("--lime", palette.accent);

    if (switchable) {
      window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify({ theme, palettes: customPalettes }));
      window.localStorage.setItem("theme", theme);
    }
  }, [customPalettes, palette, switchable, theme]);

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

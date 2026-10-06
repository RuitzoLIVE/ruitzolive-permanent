import React, { useEffect, useMemo, useState } from "react";
import { Check, Moon, Palette, RotateCcw, SunMedium } from "lucide-react";
import { type PaletteColors, type ThemeContextType, useOptionalTheme } from "@/contexts/ThemeContext";

type DraftPalette = Record<keyof PaletteColors, string>;

const colorFields: Array<{ key: keyof PaletteColors; label: string; hint: string }> = [
  { key: "background", label: "Fondo", hint: "Superficie principal" },
  { key: "surface", label: "Superficie", hint: "Tarjetas y capas" },
  { key: "text", label: "Texto", hint: "Lectura principal" },
  { key: "accent", label: "Acento", hint: "Botones y señales" },
];

const hexPattern = /^#[0-9a-fA-F]{6}$/;

function normalizeHex(value: string) {
  return value.trim().toUpperCase();
}

function normalizePalette(palette: DraftPalette): PaletteColors {
  return {
    background: normalizeHex(palette.background),
    surface: normalizeHex(palette.surface),
    text: normalizeHex(palette.text),
    accent: normalizeHex(palette.accent),
  };
}

function luminance(hex: string) {
  const channel = (position: number) => {
    const value = Number.parseInt(hex.slice(position, position + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(first: string, second: string) {
  const firstLuminance = luminance(first);
  const secondLuminance = luminance(second);
  return (Math.max(firstLuminance, secondLuminance) + 0.05) / (Math.min(firstLuminance, secondLuminance) + 0.05);
}

function paletteIsLegible(palette: DraftPalette) {
  if (!Object.values(palette).every(value => hexPattern.test(normalizeHex(value)))) return false;
  const normalized = normalizePalette(palette);
  return contrast(normalized.background, normalized.text) >= 4.5 && contrast(normalized.surface, normalized.text) >= 4.5;
}

function previewTextColor(accent: string) {
  if (!hexPattern.test(normalizeHex(accent))) return "#101010";
  return contrast(normalizeHex(accent), "#101010") >= 4.5 ? "#101010" : "#FFFFFF";
}

function AppearancePanelContent({ theme, setTheme, palette, setPalette, resetPalette, isCustomPalette }: ThemeContextType) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DraftPalette>(palette);

  useEffect(() => {
    setDraft(palette);
  }, [palette, theme]);

  const validPalette = useMemo(() => paletteIsLegible(draft), [draft]);
  const previewStyle = useMemo(() => ({
    "--preview-background": normalizeHex(draft.background),
    "--preview-surface": normalizeHex(draft.surface),
    "--preview-text": normalizeHex(draft.text),
    "--preview-accent": normalizeHex(draft.accent),
    "--preview-accent-text": previewTextColor(draft.accent),
  }) as React.CSSProperties, [draft]);

  const updateDraft = (key: keyof PaletteColors, value: string) => {
    setDraft(previous => ({ ...previous, [key]: value }));
  };

  const chooseTheme = (nextTheme: "light" | "dark") => {
    setTheme(nextTheme);
  };

  const submitPalette = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validPalette) return;
    setPalette(normalizePalette(draft));
  };

  const restorePalette = () => {
    resetPalette();
  };

  return (
    <section className="appearance-panel" aria-label="Preferencias de apariencia">
      <button
        className="appearance-panel__trigger focus-ring"
        type="button"
        aria-expanded={open}
        aria-controls="appearance-panel-dialog"
        onClick={() => setOpen(previous => !previous)}
      >
        <Palette size={16} aria-hidden="true" />
        <span>Apariencia</span>
      </button>
      {open && (
        <div className="appearance-panel__dialog" id="appearance-panel-dialog" role="dialog" aria-labelledby="appearance-panel-title">
          <div className="appearance-panel__heading">
            <div>
              <span className="appearance-panel__eyebrow">PREFERENCIAS LOCALES</span>
              <h2 id="appearance-panel-title">Apariencia</h2>
            </div>
            <span className="appearance-panel__status">Guardado aquí</span>
          </div>

          <fieldset className="appearance-panel__modes">
            <legend>Modo de color</legend>
            <div className="appearance-panel__mode-options">
              <button className={theme === "dark" ? "is-active" : ""} type="button" aria-pressed={theme === "dark"} onClick={() => chooseTheme("dark")}>
                <Moon size={15} aria-hidden="true" /> Oscuro
              </button>
              <button className={theme === "light" ? "is-active" : ""} type="button" aria-pressed={theme === "light"} onClick={() => chooseTheme("light")}>
                <SunMedium size={15} aria-hidden="true" /> Claro
              </button>
            </div>
          </fieldset>

          <form className="appearance-panel__palette" onSubmit={submitPalette}>
            <div className="appearance-panel__palette-heading">
              <div>
                <span className="appearance-panel__eyebrow">ESPECTRO DE COLOR</span>
                <strong>Personaliza este modo</strong>
              </div>
              <button className="appearance-panel__reset focus-ring" type="button" onClick={restorePalette} disabled={!isCustomPalette}>
                <RotateCcw size={13} aria-hidden="true" /> Restablecer
              </button>
            </div>
            <p className="appearance-panel__help" id="appearance-panel-help">Elige cada color desde el selector visual. Solo se aplican combinaciones con contraste legible.</p>

            <div className="appearance-panel__swatches" style={previewStyle} aria-hidden="true">
              <span>RZ</span><span>LIVE</span>
            </div>

            <div className="appearance-panel__fields">
              {colorFields.map(field => {
                const value = draft[field.key];
                const normalizedValue = normalizeHex(value);
                const isValid = hexPattern.test(normalizedValue);
                return (
                  <label key={field.key} className="appearance-panel__field">
                    <span><strong>{field.label}</strong><small>{field.hint}</small></span>
                    <input
                      className="appearance-panel__color-input"
                      type="color"
                      aria-label={`Selector de color para ${field.label.toLowerCase()}`}
                      aria-describedby="appearance-panel-help"
                      aria-invalid={!isValid}
                      value={isValid ? normalizedValue : "#000000"}
                      onChange={event => updateDraft(field.key, event.target.value)}
                    />
                    <output className="appearance-panel__color-value" aria-label={`Valor seleccionado para ${field.label.toLowerCase()}`}>
                      {isValid ? normalizedValue : "—"}
                    </output>
                  </label>
                );
              })}
            </div>
            {!validPalette && <p className="appearance-panel__validation" role="alert">Revisa la selección de colores y el contraste entre fondo, superficie y texto.</p>}
            <button className="appearance-panel__apply focus-ring" type="submit" disabled={!validPalette}>
              <Check size={15} aria-hidden="true" /> Aplicar paleta
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

export default function AppearancePanel() {
  const appearance = useOptionalTheme();
  if (!appearance) return null;
  return <AppearancePanelContent {...appearance} />;
}

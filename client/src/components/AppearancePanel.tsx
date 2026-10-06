import React, { useEffect, useMemo, useState } from "react";
import { Check, Moon, Palette, RotateCcw, Save, SunMedium, Trash2 } from "lucide-react";
import { type PaletteColors, type ThemeContextType, useOptionalTheme } from "@/contexts/ThemeContext";

type DraftPalette = Record<keyof PaletteColors, string>;

const colorFields: Array<{ key: keyof PaletteColors; label: string; hint: string }> = [
  { key: "background", label: "Fondo", hint: "Superficie principal" },
  { key: "surface", label: "Superficie", hint: "Tarjetas y capas" },
  { key: "text", label: "Texto", hint: "Lectura principal" },
  { key: "accent", label: "Acento", hint: "Botones y señales" },
];

const presetPalettes: Array<{ id: string; name: string; description: string; palette: PaletteColors }> = [
  { id: "noir-acid", name: "Noir ácido", description: "La firma RuitzoLIVE", palette: { background: "#101010", surface: "#1C1C1C", text: "#F3F0E8", accent: "#C7FF2F" } },
  { id: "papel-rojo", name: "Papel rojo", description: "Editorial y contrastado", palette: { background: "#F3F0E8", surface: "#FFFFFF", text: "#171717", accent: "#A00032" } },
  { id: "cobalto", name: "Cobalto", description: "Azul eléctrico", palette: { background: "#07111F", surface: "#102A43", text: "#F2F7FF", accent: "#45D6FF" } },
  { id: "violeta", name: "Violeta", description: "Noche cromática", palette: { background: "#160D24", surface: "#2A1745", text: "#FFF4E6", accent: "#E5A7FF" } },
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

function AppearancePanelContent({ theme, setTheme, palette, setPalette, resetPalette, isCustomPalette, savedPalettes, savePalettePreset, deletePalettePreset }: ThemeContextType) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DraftPalette>(palette);
  const [savedPaletteName, setSavedPaletteName] = useState("");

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

  const saveCurrentPalette = () => {
    if (!validPalette || !savedPaletteName.trim()) return;
    const nextPalette = normalizePalette(draft);
    setPalette(nextPalette);
    savePalettePreset(savedPaletteName, nextPalette);
    setSavedPaletteName("");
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

            <div className="appearance-panel__presets" aria-labelledby="appearance-panel-presets-title">
              <div className="appearance-panel__presets-heading">
                <span className="appearance-panel__eyebrow" id="appearance-panel-presets-title">PALETAS RÁPIDAS</span>
                <small>Un clic para aplicar</small>
              </div>
            <div className="appearance-panel__preset-list">
                {presetPalettes.map(preset => (
                  <button
                    key={preset.id}
                    className="appearance-panel__preset"
                    type="button"
                    aria-label={`Aplicar paleta ${preset.name}`}
                    onClick={() => {
                      setDraft(preset.palette);
                      setPalette(preset.palette);
                    }}
                  >
                    <span className="appearance-panel__preset-colors" aria-hidden="true">
                      <i style={{ backgroundColor: preset.palette.background }} />
                      <i style={{ backgroundColor: preset.palette.surface }} />
                      <i style={{ backgroundColor: preset.palette.text }} />
                      <i style={{ backgroundColor: preset.palette.accent }} />
                    </span>
                    <span className="appearance-panel__preset-copy">
                      <strong>{preset.name}</strong>
                      <small>{preset.description}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="appearance-panel__saved" aria-labelledby="appearance-panel-saved-title">
              <div className="appearance-panel__presets-heading">
                <span className="appearance-panel__eyebrow" id="appearance-panel-saved-title">MIS PALETAS</span>
                <small>{savedPalettes.length}/12 guardadas</small>
              </div>
              <div className="appearance-panel__save-row">
                <input
                  aria-label="Nombre de la nueva paleta"
                  value={savedPaletteName}
                  onChange={event => setSavedPaletteName(event.target.value)}
                  placeholder="Nombre de la paleta"
                  maxLength={40}
                />
                <button
                  className="appearance-panel__save-button"
                  type="button"
                  aria-label="Guardar paleta actual"
                  disabled={!validPalette || !savedPaletteName.trim() || savedPalettes.length >= 12}
                  onClick={saveCurrentPalette}
                >
                  <Save size={13} aria-hidden="true" /> Guardar
                </button>
              </div>
              {savedPalettes.length > 0 && (
                <div className="appearance-panel__saved-list">
                  {savedPalettes.map(saved => (
                    <div className="appearance-panel__saved-item" key={saved.id}>
                      <button
                        className="appearance-panel__saved-apply"
                        type="button"
                        onClick={() => { setDraft(saved.palette); setPalette(saved.palette); }}
                        aria-label={`Aplicar paleta guardada ${saved.name}`}
                      >
                        <span className="appearance-panel__preset-colors" aria-hidden="true">
                          <i style={{ backgroundColor: saved.palette.background }} />
                          <i style={{ backgroundColor: saved.palette.surface }} />
                          <i style={{ backgroundColor: saved.palette.text }} />
                          <i style={{ backgroundColor: saved.palette.accent }} />
                        </span>
                        <strong>{saved.name}</strong>
                      </button>
                      <button className="appearance-panel__saved-delete" type="button" aria-label={`Eliminar paleta ${saved.name}`} onClick={() => deletePalettePreset(saved.id)}>
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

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

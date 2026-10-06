import React from "react";
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import AppearancePanel from "./AppearancePanel";
import { ThemeProvider } from "@/contexts/ThemeContext";

function renderPanel() {
  return render(<ThemeProvider><AppearancePanel /></ThemeProvider>);
}

describe("AppearancePanel", () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.classList.remove("dark");
    ["--ink", "--ink-soft", "--paper", "--paper-deep", "--lime", "--line", "--reverse-line", "--surface-dark", "--surface-light", "--ink-overlay", "--accent-wash"].forEach(property => document.documentElement.style.removeProperty(property));
  });

  it("switches to light mode from the separated appearance panel", () => {
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: /apariencia/i }));
    fireEvent.click(screen.getByRole("button", { name: /claro/i }));

    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem("ruitzolive.appearance.v1")).toContain('"theme":"light"');
  });

  it("accepts a legible visual palette and rejects low contrast", () => {
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: /apariencia/i }));
    const applyButton = screen.getByRole("button", { name: /^Aplicar paleta$/i });

    fireEvent.change(screen.getByLabelText("Selector de color para fondo"), { target: { value: "#ffffff" } });
    fireEvent.change(screen.getByLabelText("Selector de color para superficie"), { target: { value: "#f3f3f3" } });
    fireEvent.change(screen.getByLabelText("Selector de color para texto"), { target: { value: "#101010" } });
    fireEvent.change(screen.getByLabelText("Selector de color para acento"), { target: { value: "#1b6cff" } });
    fireEvent.click(applyButton);

    expect(document.documentElement.style.getPropertyValue("--ink")).toBe("#FFFFFF");
    expect(document.documentElement.style.getPropertyValue("--surface-dark")).toContain("#FFFFFF");
    expect(document.documentElement.style.getPropertyValue("--surface-light")).toContain("#101010");
    expect(window.localStorage.getItem("ruitzolive.appearance.v1")).toContain('"background":"#FFFFFF"');

    fireEvent.change(screen.getByLabelText("Selector de color para texto"), { target: { value: "#ffffff" } });
    expect((applyButton as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toMatch(/contraste/i);
  });

  it("applies a predefined palette with one click", () => {
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: /apariencia/i }));
    fireEvent.click(screen.getByRole("button", { name: /aplicar paleta cobalto/i }));

    expect(document.documentElement.style.getPropertyValue("--ink")).toBe("#07111F");
    expect(document.documentElement.style.getPropertyValue("--lime")).toBe("#45D6FF");
    expect(window.localStorage.getItem("ruitzolive.appearance.v1")).toContain('"background":"#07111F"');
  });

  it("saves, applies and removes a named custom palette", () => {
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: /apariencia/i }));
    fireEvent.change(screen.getByLabelText("Nombre de la nueva paleta"), { target: { value: "Mi atardecer" } });
    fireEvent.change(screen.getByLabelText("Selector de color para fondo"), { target: { value: "#211A3A" } });
    fireEvent.change(screen.getByLabelText("Selector de color para superficie"), { target: { value: "#3D2D66" } });
    fireEvent.change(screen.getByLabelText("Selector de color para texto"), { target: { value: "#FFF4E6" } });
    fireEvent.change(screen.getByLabelText("Selector de color para acento"), { target: { value: "#FFB86B" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar paleta actual" }));

    expect(screen.getByRole("button", { name: "Aplicar paleta guardada Mi atardecer" })).toBeTruthy();
    expect(window.localStorage.getItem("ruitzolive.appearance.v1")).toContain("Mi atardecer");

    fireEvent.click(screen.getByRole("button", { name: "Eliminar paleta Mi atardecer" }));
    expect(screen.queryByRole("button", { name: "Aplicar paleta guardada Mi atardecer" })).toBeNull();
  });
});

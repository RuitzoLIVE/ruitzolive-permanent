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

  it("accepts a legible HEX palette and rejects an incomplete one", () => {
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: /apariencia/i }));
    const applyButton = screen.getByRole("button", { name: /aplicar paleta/i });

    fireEvent.change(screen.getByLabelText("Color HEX de fondo"), { target: { value: "#ffffff" } });
    fireEvent.change(screen.getByLabelText("Color HEX de superficie"), { target: { value: "#f3f3f3" } });
    fireEvent.change(screen.getByLabelText("Color HEX de texto"), { target: { value: "#101010" } });
    fireEvent.change(screen.getByLabelText("Color HEX de acento"), { target: { value: "#1b6cff" } });
    fireEvent.click(applyButton);

    expect(document.documentElement.style.getPropertyValue("--ink")).toBe("#FFFFFF");
    expect(document.documentElement.style.getPropertyValue("--surface-dark")).toContain("#FFFFFF");
    expect(document.documentElement.style.getPropertyValue("--surface-light")).toContain("#101010");
    expect(window.localStorage.getItem("ruitzolive.appearance.v1")).toContain('"background":"#FFFFFF"');

    fireEvent.change(screen.getByLabelText("Color HEX de fondo"), { target: { value: "#fff" } });
    expect((applyButton as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toMatch(/revisa los valores hex/i);
  });
});

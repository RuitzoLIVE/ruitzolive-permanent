/** @vitest-environment jsdom */
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "./Home";
import { ThemeProvider } from "@/contexts/ThemeContext";

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

describe("Home mobile navigation", () => {
  afterEach(() => cleanup());

  it("opens the mobile menu and exposes the profile entry without duplicating OAuth methods", () => {
    render(<ThemeProvider><Home /></ThemeProvider>);
    const navigation = screen.getByRole("navigation", { name: "Navegación principal" });
    const menuButton = screen.getByRole("button", { name: /menú/i });

    expect(navigation.classList.contains("is-open")).toBe(false);
    fireEvent.click(menuButton);

    expect(menuButton.getAttribute("aria-expanded")).toBe("true");
    expect(navigation.classList.contains("is-open")).toBe(true);
    expect(screen.getByRole("link", { name: "Abrir inicio de sesión" }).getAttribute("href")).toBe("/login");
    expect(screen.getByRole("button", { name: /apariencia/i })).not.toBeNull();
    expect(navigation.querySelector('a[href="/api/auth/google/start"]')).toBeNull();
    expect(navigation.querySelector('a[href="/api/auth/discord/start"]')).toBeNull();
  });
});

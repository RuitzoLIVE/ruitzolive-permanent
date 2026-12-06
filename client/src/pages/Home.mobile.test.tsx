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
  afterEach(() => {
    cleanup();
    window.sessionStorage.clear();
  });

  it("opens the mobile menu y mantiene el acceso al blog", () => {
    render(<ThemeProvider><Home /></ThemeProvider>);
    const navigation = screen.getByRole("navigation", { name: "Navegación principal" });
    const menuButton = screen.getByRole("button", { name: /menú/i });

    expect(navigation.classList.contains("is-open")).toBe(false);
    fireEvent.click(menuButton);

    expect(menuButton.getAttribute("aria-expanded")).toBe("true");
    expect(navigation.classList.contains("is-open")).toBe(true);
    expect(screen.getByRole("link", { name: "Abrir inicio de sesión" }).getAttribute("href")).toBe("/login");
    expect(screen.getByRole("button", { name: /apariencia/i })).not.toBeNull();
    expect(screen.getAllByRole("link", { name: "Blog" }).some(link => link.getAttribute("href") === "/blog")).toBe(true);
    expect(navigation.querySelector('a[href="/api/auth/google/start"]')).toBeNull();
    expect(navigation.querySelector('a[href="/api/auth/discord/start"]')).toBeNull();
  });

  it("no muestra un panel separado para contenido nuevo", () => {
    render(<ThemeProvider><Home /></ThemeProvider>);
    expect(screen.queryByRole("button", { name: "Abrir notificaciones de contenido" })).toBeNull();
    expect(screen.queryByText("CONTENIDO NUEVO")).toBeNull();
  });

  it("muestra el botón del centro de notificaciones con una sesión activa", () => {
    window.sessionStorage.setItem("ruitzolive-profile-toggle", JSON.stringify({ signedIn: true }));
    render(<ThemeProvider><Home /></ThemeProvider>);

    const notificationsButton = screen.getByRole("button", { name: "Abrir centro de notificaciones" });
    expect(notificationsButton.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(notificationsButton);
    expect(notificationsButton.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Respuestas y menciones")).not.toBeNull();
    expect(screen.getByRole("link", { name: "Abrir centro de notificaciones" }).getAttribute("href")).toBe("/notificaciones");
    fireEvent.pointerDown(document.body);
    expect(screen.queryByText("Respuestas y menciones")).toBeNull();
    expect(notificationsButton.getAttribute("aria-expanded")).toBe("false");
  });

  it("updates the profile toggle immediately when the saved avatar and decoration change", () => {
    window.sessionStorage.setItem("ruitzolive-profile-toggle", JSON.stringify({
      avatarUrl: "https://gravatar.com/avatar/hash?v=1",
      avatarDecorationUrl: "https://cdn.discordapp.com/avatar-decoration-presets/first.png",
      signedIn: true,
    }));
    render(<ThemeProvider><Home /></ThemeProvider>);

    const profileLink = screen.getByRole("link", { name: "Abrir tu cuenta" });
    expect(profileLink.querySelector("img")?.getAttribute("src")).toContain("v=1");
    expect(profileLink.querySelector(".avatar-with-decoration__decoration")?.getAttribute("src")).toContain("first.png");

    window.sessionStorage.setItem("ruitzolive-profile-toggle", JSON.stringify({
      avatarUrl: "https://gravatar.com/avatar/hash?v=2",
      avatarDecorationUrl: "https://cdn.discordapp.com/avatar-decoration-presets/second.png",
      signedIn: true,
    }));
    fireEvent(window, new Event("ruitzolive-profile-updated"));

    expect(profileLink.querySelector("img")?.getAttribute("src")).toContain("v=2");
    expect(profileLink.querySelector(".avatar-with-decoration__decoration")?.getAttribute("src")).toContain("second.png");
  });
});

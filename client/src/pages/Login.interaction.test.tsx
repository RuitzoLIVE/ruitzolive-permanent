/** @vitest-environment jsdom */
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode; [key: string]: unknown }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

import Login from "./Login";
import Home from "./Home";

describe("Login interactions and accessible entry points", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    window.history.replaceState({}, "", "/login");
  });

  it("exposes only the remaining public social OAuth flows", () => {
    render(<Login />);

    expect(screen.queryByRole("button", { name: /manus/i })).toBeNull();
    expect(screen.getByRole("link", { name: /google/i }).getAttribute("href")).toBe("/api/auth/google/start");
    expect(screen.getByRole("link", { name: /discord/i }).getAttribute("href")).toBe("/api/auth/discord/start");
    expect(screen.getByRole("link", { name: /twitch/i }).getAttribute("href")).toBe("/api/auth/twitch/start");
    expect(screen.getByRole("link", { name: /kick/i }).getAttribute("href")).toBe("/api/auth/kick/start");
    expect(screen.getByRole("link", { name: /Cuenta de X/i }).getAttribute("href")).toBe("/api/auth/auth0/start");
    expect(screen.getByRole("link", { name: /Cuenta de Spotify/i }).getAttribute("href")).toBe("/api/auth/auth0/start");
  });

  it("navigates through one profile entry to /login at desktop and mobile widths", async () => {
    const user = userEvent.setup();
    for (const width of [1280, 390]) {
      window.innerWidth = width;
      render(<Home />);
      const profiles = screen.getAllByRole("link", { name: "Abrir inicio de sesión" });
      expect(profiles).toHaveLength(1);
      const profile = profiles[0];

      await user.click(profile);

      expect(profile.getAttribute("href")).toBe("/login");
      expect(profile.className).toContain("profile-toggle");
      expect(profile.className).toContain("focus-ring");
      cleanup();
    }
  });

  it("follows the real keyboard tab order from public methods through the legal links", async () => {
    const user = userEvent.setup();
    render(<Login />);

    screen.getByRole("link", { name: "Volver al archivo" }).focus();
    const focusable = [
      screen.getByRole("link", { name: /google/i }),
      screen.getByRole("link", { name: /discord/i }),
      screen.getByRole("link", { name: /twitch/i }),
      screen.getByRole("link", { name: /kick/i }),
      screen.getByRole("link", { name: /Cuenta de X/i }),
      screen.getByRole("link", { name: /Cuenta de Spotify/i }),
      screen.getByRole("link", { name: "Condiciones del Servicio" }),
      screen.getByRole("link", { name: "Política de Privacidad" }),
    ];
    for (const control of focusable) {
      await user.tab();
      expect(document.activeElement).toBe(control);
    }
    cleanup();
  });

  it("marks the profile and login methods with focus-visible styling hooks", () => {
    render(<Home />);
    expect(screen.getByRole("link", { name: "Abrir inicio de sesión" }).className).toContain("focus-ring");

    cleanup();
    render(<Login />);
    expect(screen.queryByRole("button", { name: /manus/i })).toBeNull();
    expect(screen.getByRole("link", { name: /google/i }).className).toContain("focus-ring");
    expect(screen.getByRole("link", { name: /twitch/i }).className).toContain("focus-ring");
    expect(screen.getByRole("link", { name: /kick/i }).className).toContain("focus-ring");
    expect(screen.getByRole("link", { name: /Cuenta de X/i }).className).toContain("focus-ring");
  });
});

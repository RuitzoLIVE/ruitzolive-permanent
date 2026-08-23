/** @vitest-environment jsdom */
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
const { authState } = vi.hoisted(() => ({
  authState: { user: null as null | { name: string }, loading: false, logout: vi.fn() },
}));

import Home from "./Home";

vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => authState,
}));

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

describe("Home mobile navigation", () => {
  afterEach(() => {
    authState.user = null;
    authState.loading = false;
    cleanup();
  });

  it("changes the profile entry to /cuenta for an authenticated visitor", () => {
    authState.user = { name: "RuitzoLIVE" };
    render(<Home />);
    const profile = screen.getByRole("link", { name: "Abrir cuenta" });
    expect(profile.getAttribute("href")).toBe("/cuenta");
    expect(profile.className).toContain("is-authenticated");
  });

  it("opens the mobile menu and exposes the profile entry without duplicating OAuth methods", () => {
    render(<Home />);
    const navigation = screen.getByRole("navigation", { name: "Navegación principal" });
    const menuButton = screen.getByRole("button", { name: /menú/i });

    expect(navigation.classList.contains("is-open")).toBe(false);
    fireEvent.click(menuButton);

    expect(menuButton.getAttribute("aria-expanded")).toBe("true");
    expect(navigation.classList.contains("is-open")).toBe(true);
    expect(screen.getByRole("link", { name: "Abrir inicio de sesión" }).getAttribute("href")).toBe("/login");
    expect(navigation.querySelector('a[href="/api/auth/google/start"]')).toBeNull();
    expect(navigation.querySelector('a[href="/api/auth/discord/start"]')).toBeNull();
  });
});

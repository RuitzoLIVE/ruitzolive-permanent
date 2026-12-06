/** @vitest-environment jsdom */
import React, { useMemo } from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router as AppRouter } from "../App";
import { ThemeProvider } from "../contexts/ThemeContext";
import Home from "./Home";
import Login from "./Login";
import { Router as WouterRouter } from "wouter";
import { memoryLocation } from "wouter/memory-location";

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

const TestRouter = ({ initialPath = "/" }: { initialPath?: string }) => {
  const { hook } = useMemo(() => memoryLocation({ path: initialPath, record: true }), [initialPath]);

  return (
    <ThemeProvider defaultTheme="dark">
      <WouterRouter hook={hook}>
        <AppRouter />
      </WouterRouter>
    </ThemeProvider>
  );
};

describe("real login navigation and focus hooks", () => {
  afterEach(() => cleanup());

  it.each([1280, 390])("renders Login after clicking the profile button at %spx", async (width) => {
    window.innerWidth = width;
    const user = userEvent.setup();
    render(<TestRouter />);

    await user.click(screen.getByRole("link", { name: "Abrir inicio de sesión" }));

    await waitFor(() => {
      expect(document.querySelector(".login-page")).not.toBeNull();
    });
    expect(screen.getByRole("link", { name: /google/i })).toBeTruthy();
    expect(screen.getByRole("link", { name: /discord/i })).toBeTruthy();
    expect(screen.getByRole("link", { name: /twitch/i })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Cuenta de X/i })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /manus/i })).toBeNull();
    expect(document.querySelector("#login-title")?.textContent).toContain("sesión");
  });

  it("exposes observable focus hooks for every profile and login control", () => {
    const { container } = render(
      <>
        <Home />
        <Login />
      </>,
    );

    const controls = [
      container.querySelector(".profile-toggle"),
      ...Array.from(container.querySelectorAll(".login-method")),
    ].filter((control): control is HTMLElement => control instanceof HTMLElement);

    expect(controls).toHaveLength(6);
    for (const control of controls) {
      control.focus();
      expect(document.activeElement).toBe(control);
      expect(control.className).toContain("focus-ring");
    }
  });
});

void Login;

/** @vitest-environment jsdom */
import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Home from "./Home";

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

describe("Home mobile legal navigation", () => {
  it("opens the mobile menu and exposes both canonical legal links", () => {
    render(<Home />);
    const navigation = screen.getByRole("navigation", { name: "Navegación principal" });
    const menuButton = screen.getByRole("button", { name: /menú/i });

    expect(navigation.classList.contains("is-open")).toBe(false);
    fireEvent.click(menuButton);

    expect(menuButton.getAttribute("aria-expanded")).toBe("true");
    expect(navigation.classList.contains("is-open")).toBe(true);
    expect(within(navigation).getByRole("link", { name: "Condiciones del Servicio" }).getAttribute("href")).toBe("/terminos-de-servicio");
    expect(within(navigation).getByRole("link", { name: "Política de Privacidad" }).getAttribute("href")).toBe("/politica-de-privacidad");
  });
});

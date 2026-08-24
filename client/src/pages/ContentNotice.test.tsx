/** @vitest-environment jsdom */
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "./Home";

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => <a href={href} {...props}>{children}</a>,
}));

describe("exclusive content notifications", () => {
  afterEach(() => cleanup());

  it("keeps the horizontal content notice out of the archive header", () => {
    render(<Home />);
    expect(screen.queryByText("CONTENIDO NUEVO EN EL ARCHIVO")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("exposes the real latest archive notice only through the bell control", () => {
    render(<Home />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir notificaciones de contenido" }));
    const panel = screen.getByRole("dialog", { name: "Notificaciones" });
    expect(panel.textContent).toContain("CONTENIDO NUEVO");
    expect(panel.textContent).toContain(":v");
    expect(panel.querySelector('a[href="https://ruitzolive.blogspot.com/2026/03/NuevoFotodePerfildeIG.html"]')).not.toBeNull();
  });
});

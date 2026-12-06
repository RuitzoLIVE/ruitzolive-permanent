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

  it("retira el aviso público de contenido nuevo del archivo", () => {
    render(<Home />);
    expect(screen.queryByText("CONTENIDO NUEVO EN EL ARCHIVO")).toBeNull();
    expect(screen.queryByText("CONTENIDO NUEVO")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("mantiene el blog como destino de las publicaciones", () => {
    render(<Home />);
    expect(screen.getAllByRole("link", { name: "Blog" }).some(link => link.getAttribute("href") === "/blog")).toBe(true);
    expect(screen.queryByRole("button", { name: "Abrir notificaciones de contenido" })).toBeNull();
  });
});

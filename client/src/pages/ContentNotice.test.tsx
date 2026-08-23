/** @vitest-environment jsdom */
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "./Home";

vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({ user: null, loading: false, logout: vi.fn() }),
}));

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => <a href={href} {...props}>{children}</a>,
}));

describe("public content notice", () => {
  beforeEach(() => window.sessionStorage.clear());
  afterEach(() => cleanup());

  it("shows the latest real archive entry to every visitor", () => {
    render(<Home />);
    const notice = screen.getByRole("status");
    expect(notice.textContent).toContain("CONTENIDO NUEVO EN EL ARCHIVO");
    expect(notice.textContent).toContain(":v");
    expect(notice.querySelector('a[href="https://ruitzolive.blogspot.com/2026/03/NuevoFotodePerfildeIG.html"]')).not.toBeNull();
  });

  it("can be dismissed for the current browser session", () => {
    render(<Home />);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar aviso de contenido nuevo" }));
    expect(screen.queryByRole("status")).toBeNull();
    expect(window.sessionStorage.getItem("ruitzolive-content-notice-dismissed")).toBe("1");
  });
});

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
const { useAuthMock } = vi.hoisted(() => ({ useAuthMock: vi.fn(() => ({ user: null, loading: false, logout: vi.fn() })) }));

vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: useAuthMock }));

import Login from "./Login";

vi.mock("wouter", () => ({
  useLocation: () => ["/login", vi.fn()],
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode; [key: string]: unknown }) => <a href={href} {...props}>{children}</a>,
}));

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

describe("Login page", () => {
  it("renders the three session methods and both legal links", () => {
    const html = renderToStaticMarkup(<Login />);

    expect(html).toContain("Manus");
    expect(html).toContain("Google");
    expect(html).toContain("Discord");
    expect(html).toContain("X");
    expect(html).toContain('href="/terminos-de-servicio"');
    expect(html).toContain('href="/politica-de-privacidad"');
  });

  it("keeps the login page independent from the home header OAuth buttons", () => {
    const html = renderToStaticMarkup(<Login />);

    expect(html).toContain('href="/"');
    expect(html).toContain('aria-label="Métodos de inicio de sesión"');
    expect(html).toContain('href="/api/auth/google/start"');
    expect(html).toContain('href="/api/auth/discord/start"');
    expect(html).toContain('href="/api/auth/x/start"');
  });
});

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({ user: null, loading: false, logout: vi.fn() }),
}));

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode; [key: string]: unknown }) => (
    <a href={href} {...props}>{children}</a>
  ),
  useLocation: () => ["/login", vi.fn()],
}));

import Home, { authLegalLinks } from "./Home";
import Login from "./Login";
import PrivacyPolicy from "./PrivacyPolicy";
import TermsOfService from "./TermsOfService";

describe("Public legal pages", () => {
  it("exposes canonical public paths before social login", () => {
    expect(authLegalLinks).toEqual([
      { label: "Condiciones del Servicio", href: "/terminos-de-servicio" },
      { label: "Política de Privacidad", href: "/politica-de-privacidad" },
    ]);
  });

  it("renders the legal links visibly on the dedicated login page", () => {
    const homeMarkup = renderToStaticMarkup(<Home />);
    const loginMarkup = renderToStaticMarkup(<Login />);
    expect(homeMarkup).not.toContain("/api/auth/google/start");
    expect(homeMarkup).not.toContain("/api/auth/discord/start");
    expect(loginMarkup).toContain('href="/terminos-de-servicio"');
    expect(loginMarkup).toContain('href="/politica-de-privacidad"');
    expect(loginMarkup).toContain("Antes de iniciar sesión");
  });

  it("renders both independent legal documents with their public headings", () => {
    const terms = renderToStaticMarkup(<TermsOfService />);
    const privacy = renderToStaticMarkup(<PrivacyPolicy />);
    expect(terms).toContain("Condiciones del Servicio");
    expect(terms).toContain("DOCUMENTO 01 / CONDICIONES");
    expect(privacy).toContain("Política de Privacidad");
    expect(privacy).toContain("DOCUMENTO 02 / PRIVACIDAD");
  });

  it("documents current social authentication, account linking and third-party counters", () => {
    const terms = renderToStaticMarkup(<TermsOfService />);
    const privacy = renderToStaticMarkup(<PrivacyPolicy />);
    expect(terms).toContain("Vinculación de cuentas");
    expect(terms).toContain("livecounts.nl y livecounts.io");
    expect(privacy).toContain("Vinculación entre proveedores");
    expect(privacy).toContain("livecounts.nl y livecounts.io");
    expect(privacy).toContain("aviso editorial");
  });
});

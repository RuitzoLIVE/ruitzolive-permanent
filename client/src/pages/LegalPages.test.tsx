import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

import Home, { authLegalLinks } from "./Home";
import PrivacyPolicy from "./PrivacyPolicy";
import TermsOfService from "./TermsOfService";

describe("Public legal pages", () => {
  it("exposes canonical public paths before social login", () => {
    expect(authLegalLinks).toEqual([
      { label: "Condiciones del Servicio", href: "/terminos-de-servicio" },
      { label: "Política de Privacidad", href: "/politica-de-privacidad" },
    ]);
  });

  it("renders the legal links visibly in the pre-login Home markup", () => {
    const markup = renderToStaticMarkup(<Home />);
    expect(markup.match(/href="\/terminos-de-servicio"/g)?.length).toBeGreaterThanOrEqual(2);
    expect(markup.match(/href="\/politica-de-privacidad"/g)?.length).toBeGreaterThanOrEqual(2);
    expect(markup).toContain("auth-legal-links");
    expect(markup).toContain("auth-legal-links--mobile");
  });

  it("renders both independent legal documents with their public headings", () => {
    const terms = renderToStaticMarkup(<TermsOfService />);
    const privacy = renderToStaticMarkup(<PrivacyPolicy />);
    expect(terms).toContain("Condiciones del Servicio");
    expect(terms).toContain("DOCUMENTO 01 / CONDICIONES");
    expect(privacy).toContain("Política de Privacidad");
    expect(privacy).toContain("DOCUMENTO 02 / PRIVACIDAD");
  });
});

import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/trpc", () => ({
  trpc: {
    site: {
      registerVisit: {
        useMutation: () => ({ mutate: vi.fn() }),
      },
    },
  },
}));

import SiteFooter, { getCopyrightYear, retroCounterClassName, socialLinks } from "./SiteFooter";

describe("getCopyrightYear", () => {
  it("returns the calendar year from the provided date", () => {
    expect(getCopyrightYear(new Date("2026-08-22T00:00:00.000Z"))).toBe(2026);
  });
});

describe("SiteFooter retro counter", () => {
  it("renders the retro classes in the actual footer markup", () => {
    const markup = renderToStaticMarkup(<SiteFooter />);
    expect(markup).toContain('class="footer__visit-digits footer__visit-digits--retro"');
    expect(retroCounterClassName).toContain("footer__visit-digits--retro");
  });
});

describe("SiteFooter responsive counter CSS", () => {
  it("defines the compact mobile rule for the retro counter", () => {
    const css = readFileSync(new URL("../index.css", import.meta.url), "utf8");
    const mobileBlock = css.match(/@media \(max-width: 560px\) \{([\s\S]*?)\n\}/)?.[1] ?? "";

    expect(mobileBlock).toContain(".footer__visit-digits--retro");
    expect(mobileBlock).toContain("min-width:68px");
    expect(mobileBlock).toContain("font-size:17px");
  });
});

describe("SiteFooter social links", () => {
  it("shows guns.lol as the featured destination with the correct URL", () => {
    const featured = socialLinks.find(link => link.featured);
    expect(featured?.label).toBe("guns.lol");
    expect(featured?.href).toBe("https://guns.lol/ruitzolive");
    expect(featured?.gunsLogo).toBe(true);
    const markup = renderToStaticMarkup(<SiteFooter />);
    expect(markup).toContain('class="guns-lol-logo"');
    expect(markup).toContain('src="data:image/png;base64,iVBORw0KGgo');
    expect(markup).not.toContain("/manus-storage/guns-favicon");
  });

  it("incluye el perfil de Mastodon con rel me y su icono oficial", () => {
    const mastodon = socialLinks.find(link => link.label === "Mastodon");
    expect(mastodon?.href).toBe("https://mastodon.social/@Ruitzo");
    expect(mastodon?.rel).toBe("me");
    expect(mastodon?.brand).toBe("Mastodon");

    const markup = renderToStaticMarkup(<SiteFooter />);
    expect(markup).toContain('href="https://mastodon.social/@Ruitzo"');
    expect(markup).toContain('rel="me"');
    expect(markup).toContain('aria-label="Mastodon"');
  });
});

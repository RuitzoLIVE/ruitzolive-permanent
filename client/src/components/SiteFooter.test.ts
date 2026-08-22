import { describe, expect, it } from "vitest";
import { getCopyrightYear, socialLinks } from "./SiteFooter";

describe("getCopyrightYear", () => {
  it("returns the calendar year from the provided date", () => {
    expect(getCopyrightYear(new Date("2026-08-22T00:00:00.000Z"))).toBe(2026);
  });
});

describe("SiteFooter social links", () => {
  it("shows guns.lol as the featured destination with the correct URL", () => {
    const featured = socialLinks.find(link => link.featured);
    expect(featured?.label).toBe("guns.lol");
    expect(featured?.href).toBe("https://guns.lol/ruitzolive");
  });
});

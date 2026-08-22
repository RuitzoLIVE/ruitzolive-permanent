import { describe, expect, it } from "vitest";
import { primaryNavLinks, socialLinks } from "./Home";

describe("Home mobile navigation", () => {
  it("includes Redes and Estado exactly once", () => {
    expect(primaryNavLinks.filter(link => link.href === "/redes")).toHaveLength(1);
    expect(primaryNavLinks.filter(link => link.href === "/estado")).toHaveLength(1);
    expect(primaryNavLinks.map(link => link.label)).toEqual([
      "Archivo",
      "Sobre Ruitzo",
      "Media",
      "Listening",
      "Redes",
      "Estado",
    ]);
  });

  it("does not expose retired Patreon or DeviantArt links", () => {
    const labels = socialLinks.map(link => link.label.toLowerCase());
    const destinations = socialLinks.map(link => link.href.toLowerCase());
    expect(labels.some(label => label.includes("patreon"))).toBe(false);
    expect(labels.some(label => label.includes("deviantart"))).toBe(false);
    expect(destinations.some(href => href.includes("patreon") || href.includes("deviantart"))).toBe(false);
  });
});

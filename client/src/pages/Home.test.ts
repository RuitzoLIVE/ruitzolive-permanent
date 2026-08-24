import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { primaryNavLinks, socialLinks } from "./Home";

const styles = readFileSync(resolve(process.cwd(), "client/src/index.css"), "utf8");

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

  it("keeps the desktop account controls immediately before Ver canal without changing mobile orders", () => {
    const desktopControls = styles.match(/@media \(min-width: 981px\) \{([\s\S]*?)\n\}/)?.[1] ?? "";
    expect(desktopControls).toContain(".masthead__notifications { order:3; margin-left:-8px; }");
    expect(desktopControls).toContain(".profile-toggle { order:4; }");
    expect(desktopControls).toContain(".masthead__cta { order:5; }");
    expect(styles).toContain("@media (max-width: 980px)");
    expect(styles).toContain(".masthead__notifications { order:3; }");
    expect(styles).toContain(".profile-toggle { display:inline-flex; order:4; }");
  });

  it("constrains the header rhythm on very wide screens without changing smaller breakpoints", () => {
    const wideScreenHeader = styles.match(/@media \(min-width: 1440px\) \{([\s\S]*?)\n\}/)?.[1] ?? "";
    expect(wideScreenHeader).toContain(".masthead__main { width:min(100%, 1880px);");
    expect(wideScreenHeader).toContain("margin-inline:auto;");
    expect(wideScreenHeader).toContain(".masthead__nav { gap:clamp(20px, 1.15vw, 30px); }");
    expect(styles).toContain("@media (max-width: 980px)");
  });
});

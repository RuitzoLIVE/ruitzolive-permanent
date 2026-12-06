import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { homeStructuredData, primaryNavLinks, serializeJsonLd, socialLinks } from "./Home";

const styles = readFileSync(resolve(process.cwd(), "client/src/index.css"), "utf8");
const homeSource = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");

describe("Home mobile navigation", () => {
  it("includes Redes and Estado exactly once", () => {
    expect(primaryNavLinks.filter(link => link.href === "/redes")).toHaveLength(1);
    expect(primaryNavLinks.filter(link => link.href === "/estado")).toHaveLength(1);
    expect(primaryNavLinks.find(link => link.label === "Sobre Ruitzo")?.href).toBe("/acercaderuitzo");
    expect(primaryNavLinks.map(link => link.label)).toEqual([
      "Archivo",
      "Sobre Ruitzo",
      "Blog",
      "Media",
      "Listening",
      "Playlists",
      "Redes",
      "Comunidad",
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

  it("describes the existing media archive instead of a future placeholder", () => {
    expect(homeSource).toContain("Reels, TikToks y videos recientes");
    expect(homeSource).toContain("> Ver media <");
    expect(homeSource).toContain("Explora lo último de cada plataforma.");
    expect(homeSource).not.toContain("Esta puerta abre pronto.");
    expect(homeSource).not.toContain('id="sobre"');
  });

  it("keeps a logical heading hierarchy for search engines and assistive technology", () => {
    expect(homeSource).toContain('<h1 id="hero-title">');
    expect(homeSource).toContain('aria-labelledby="media-rail-title"');
    expect(homeSource).toContain('<h2 id="media-rail-title">MEDIA</h2>');
    expect(homeSource).toContain('<h2 id="feed-title">El archivo reciente</h2>');
    expect(homeSource).toContain('<h3>{post.title}</h3>');
    expect(homeSource).not.toContain('<h2>{post.title}</h2>');
  });

  it("publishes structured data for the recent article archive", () => {
    const graph = homeStructuredData["@graph"];
    const website = graph.find((entry) => entry["@type"] === "WebSite");
    const list = graph.find((entry) => entry["@type"] === "ItemList");

    expect(homeSource).toContain('type="application/ld+json"');
    expect(website).toMatchObject({ "@type": "WebSite", inLanguage: "es-MX" });
    expect(list).toMatchObject({ "@type": "ItemList", numberOfItems: 5 });
    expect(list?.itemListElement).toHaveLength(5);
    expect(list?.itemListElement.every((item) => item.item["@type"] === "BlogPosting")).toBe(true);
    expect(list?.itemListElement.every((item) => item.item.datePublished && item.item.headline && item.item.url)).toBe(true);
    expect(() => JSON.parse(serializeJsonLd(homeStructuredData))).not.toThrow();
  });

  it("keeps the highlighted hero word intact at every viewport", () => {
    expect(styles).toContain(".hero h1 em { color:var(--lime); font-style:normal; white-space:nowrap;");
    expect(styles).toContain("overflow-wrap:normal; word-break:normal; hyphens:none;");
  });

  it("keeps Ver canal between Apariencia and the account controls without changing mobile orders", () => {
    const desktopControls = styles.match(/@media \(min-width: 981px\) \{([\s\S]*?)\n\}/)?.[1] ?? "";
    expect(desktopControls).toContain(".masthead__cta { order:3; }");
    expect(desktopControls).toContain(".masthead__notifications { order:4; margin-left:-8px; }");
    expect(desktopControls).toContain(".profile-toggle { order:5; }");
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

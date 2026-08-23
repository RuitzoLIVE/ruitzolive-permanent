import { describe, expect, it } from "vitest";
import { formatDuration, getPageStatus, publicPages, siteCorrections } from "./Status";

describe("Status public page inventory", () => {
  it("lists each public route exactly once", () => {
    expect(publicPages.map(page => page.path)).toEqual([
      "/",
      "/ruitzolistening",
      "/media",
      "/redes",
      "/estado",
    ]);
    expect(new Set(publicPages.map(page => page.path)).size).toBe(publicPages.length);
    expect(publicPages.every(page => page.name && page.description)).toBe(true);
  });

  it("classifies each route from its own HTTP response", () => {
    expect(getPageStatus(200, true)).toBe("operational");
    expect(getPageStatus(503, false)).toBe("degraded");
    expect(getPageStatus(404, false)).toBe("unknown");
  });

  it("summarizes the visible site corrections without duplicate entries", () => {
    const titles = siteCorrections.map(correction => correction.title);
    expect(titles).toContain("Visitas sin inflación");
    expect(titles).toContain("Navegación móvil visible");
    expect(titles).toContain("Estado transparente");
    expect(titles).toContain("Errores OAuth identificados");
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("formats incident durations for the detailed history", () => {
    const startedAt = "2026-01-01T00:00:00.000Z";
    expect(formatDuration(startedAt, "2026-01-01T00:45:00.000Z")).toBe("45 min");
    expect(formatDuration(startedAt, "2026-01-01T02:30:00.000Z")).toBe("2 h 30 min");
  });
});

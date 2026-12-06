import { describe, expect, it } from "vitest";
import { filterIncidents, filterStatusReport, formatDuration, getPageHref, getPageStatus, publicPages, reportCategoryLabels, reportStateLabels, siteNews, siteResolved, statusReportItems } from "./Status";

describe("Status public page inventory", () => {
  it("lists each public route exactly once", () => {
    expect(publicPages.map(page => page.path)).toEqual([
      "/",
      "/acercaderuitzo",
      "/blog",
      "/comunidad",
      "/reportes",
      "/ruitzolistening",
      "/playlistbyruitzomusic",
      "/media",
      "/redes",
      "/cuenta",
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

  it("redirects the protected account cell to login without an active session", () => {
    const accountPage = publicPages.find(page => page.path === "/cuenta");
    expect(accountPage).toMatchObject({ name: "Cuenta", requiresSession: true });
    expect(getPageHref(accountPage!, false)).toBe("/login");
    expect(getPageHref(accountPage!, true)).toBe("/cuenta");
  });

  it("separates recent news from completed site improvements without duplicates", () => {
    const titles = siteResolved.map(correction => correction.title);
    expect(titles).toContain("Visitas sin inflación");
    expect(titles).toContain("Navegación móvil visible");
    expect(titles).toContain("Estado transparente");
    expect(titles).toContain("Mensajes de autenticación claros");
    expect(new Set(titles).size).toBe(titles.length);
    expect(siteNews.map(item => item.title)).toContain("Acceso público con Kick");
    expect(siteNews.map(item => item.title)).toContain("Hilos de conversación en Comunidad");
    expect(siteNews.map(item => item.title)).toContain("Gestión de comentarios propios");
    expect(siteNews.map(item => item.title)).not.toContain("Avisos Discord estructurados");
    expect(siteNews.map(item => item.title)).toContain("Cuentas vinculadas más claras");
    expect(siteNews.map(item => item.title)).toContain("Avatar Discord con decoración oficial");
  });

  it("formats incident durations for the detailed history", () => {
    const startedAt = "2026-01-01T00:00:00.000Z";
    expect(formatDuration(startedAt, "2026-01-01T00:45:00.000Z")).toBe("45 min");
    expect(formatDuration(startedAt, "2026-01-01T02:30:00.000Z")).toBe("2 h 30 min");
  });

  it("filters the incident history by its selected status", () => {
    const incidents = [
      { id: 1, status: "resolved" as const },
      { id: 2, status: "unresolved" as const },
      { id: 3, status: "resolved" as const },
    ];
    expect(filterIncidents(incidents, "all")).toHaveLength(3);
    expect(filterIncidents(incidents, "resolved").map(incident => incident.id)).toEqual([1, 3]);
    expect(filterIncidents(incidents, "monitoring")).toEqual([]);
  });

  it("consolidates verified work without duplicating report records", () => {
    expect(statusReportItems.length).toBeGreaterThanOrEqual(18);
    expect(new Set(statusReportItems.map(item => item.id)).size).toBe(statusReportItems.length);
    expect(statusReportItems.some(item => item.id === "gravatar-refresh" && item.state === "resolved")).toBe(true);
    expect(statusReportItems.some(item => item.id === "discord-avatar-decoration" && item.category === "accounts" && item.state === "available")).toBe(true);
    expect(statusReportItems.some(item => item.id === "media-archive" && item.category === "media")).toBe(true);
    expect(statusReportItems.every(item => item.title && item.description)).toBe(true);
    expect(statusReportItems.some(item => item.id === "spotify-playlists" && item.state === "limited")).toBe(true);
    expect(statusReportItems.some(item => item.id === "kick-auth" && item.category === "accounts" && item.state === "available")).toBe(true);
    expect(statusReportItems.some(item => item.id === "community-comment-management" && item.category === "community" && item.state === "available")).toBe(true);
    expect(statusReportItems.some(item => item.id === "discord-alert-automation")).toBe(false);
  });

  it("filters the consolidated report by area and availability without hiding recorded limits", () => {
    const accounts = filterStatusReport(statusReportItems, "accounts", "all");
    expect(accounts.map(item => item.id)).toContain("google-discord-auth");
    expect(accounts.map(item => item.id)).toContain("x-auth-limited");
    expect(filterStatusReport(statusReportItems, "all", "limited").map(item => item.id)).toEqual(["spotify-playlists", "x-auth-limited", "advanced-twitch-scope"]);
    expect(filterStatusReport(statusReportItems, "media", "resolved").map(item => item.id)).toEqual(["reel-overlay"]);
    expect(Object.keys(reportCategoryLabels)).toContain("media");
    expect(Object.keys(reportStateLabels)).toContain("limited");
  });
});

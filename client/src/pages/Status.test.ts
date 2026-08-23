import { describe, expect, it } from "vitest";
import { getPageStatus, incidentReport, publicPages, siteCorrections } from "./Status";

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

  it("reports only verified fixes as solved and keeps unresolved real-world checks under observation", () => {
    const maintenance = incidentReport.find(incident => incident.id === "global-maintenance");
    const oauth = incidentReport.find(incident => incident.id === "oauth-session");
    const spa = incidentReport.find(incident => incident.id === "spa-404");
    expect(maintenance?.status).toBe("monitoring");
    expect(oauth?.status).toBe("monitoring");
    expect(spa?.status).toBe("resolved");
    expect(incidentReport.every(incident => incident.title && incident.evidence && incident.nextStep)).toBe(true);
  });

  it("summarizes the visible site corrections", () => {
    const titles = siteCorrections.map(correction => correction.title);
    expect(titles).toContain("Visitas sin inflación");
    expect(titles).toContain("Navegación móvil visible");
    expect(titles).toContain("Estado transparente");
  });
});

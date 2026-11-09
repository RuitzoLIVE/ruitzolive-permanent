import { beforeEach, describe, expect, it, vi } from "vitest";

const visitMocks = vi.hoisted(() => {
  let totalVisits = 0;
  return {
    getTotal: () => totalVisits,
    reset: () => { totalVisits = 0; },
    recordSiteVisit: vi.fn(async () => ++totalVisits),
    getSiteVisitCount: vi.fn(async () => totalVisits),
  };
});

vi.mock("./db", () => ({
  getSiteIncidents: vi.fn(async () => []),
  getSiteVisitCount: visitMocks.getSiteVisitCount,
  recordSiteVisit: visitMocks.recordSiteVisit,
}));
vi.mock("./providerHealth", () => ({
  getProviderHealth: vi.fn(async () => []),
  PROVIDER_HEALTH_MANUAL_MIN_AGE_MS: 10_000,
}));

import { appRouter, getAuthenticationStatus, shouldCountVisit, VISIT_DEDUP_COOKIE } from "./routers";
import { getProviderHealth } from "./providerHealth";

function createContext(cookie?: string) {
  return {
    req: {
      headers: cookie ? { cookie } : {},
      secure: true,
    },
    res: { cookie: vi.fn() },
    user: null,
  } as never;
}

describe("organic site visits", () => {
  beforeEach(() => {
    visitMocks.reset();
    vi.clearAllMocks();
  });

  it("counts a visitor without a deduplication cookie", () => {
    expect(shouldCountVisit()).toBe(true);
    expect(shouldCountVisit("session=abc; theme=dark")).toBe(true);
  });

  it("does not count a repeated visit during the deduplication window", () => {
    expect(shouldCountVisit(`${VISIT_DEDUP_COOKIE}=1`)).toBe(false);
    expect(shouldCountVisit(`theme=dark; ${VISIT_DEDUP_COOKIE}=1; session=abc`)).toBe(false);
  });

  it("marks authentication as operational only when every public provider is configured", () => {
    expect(getAuthenticationStatus([true, true, true])).toBe("operational");
    expect(getAuthenticationStatus([true, false, true])).toBe("degraded");
  });

  it("includes authentication in the public system pulse", async () => {
    const systemStatus = await appRouter.createCaller(createContext()).site.status();
    expect(systemStatus.components).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "authentication", name: "Autenticación" }),
    ]));
    expect(getProviderHealth).toHaveBeenCalledWith({});
  });

  it("lets visitors refresh the public status manually with the minimum interval", async () => {
    const refreshed = await appRouter.createCaller(createContext()).site.refreshStatus();
    expect(refreshed.checkedAt).toEqual(expect.any(String));
    expect(refreshed.components).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "application" }),
      expect.objectContaining({ id: "authentication" }),
    ]));
    expect(getProviderHealth).toHaveBeenCalledWith({ maxAgeMs: 10_000 });
  });

  it("counts the first footer mount and ignores the repeated mount", async () => {
    const firstContext = createContext();
    const firstVisit = await appRouter.createCaller(firstContext).site.registerVisit();
    const secondContext = createContext(`${VISIT_DEDUP_COOKIE}=1`);
    const secondVisit = await appRouter.createCaller(secondContext).site.registerVisit();

    expect(firstVisit).toMatchObject({ available: true, totalVisits: 1, counted: true });
    expect(secondVisit).toMatchObject({ available: true, totalVisits: 1, counted: false });
    expect(visitMocks.recordSiteVisit).toHaveBeenCalledTimes(1);
    expect(visitMocks.getSiteVisitCount).toHaveBeenCalledTimes(1);
    expect(firstContext.res.cookie).toHaveBeenCalledWith(
      VISIT_DEDUP_COOKIE,
      "1",
      expect.objectContaining({ httpOnly: true, maxAge: 30 * 60 * 1000 }),
    );
    expect(secondContext.res.cookie).not.toHaveBeenCalled();
  });
});

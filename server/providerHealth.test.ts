import { afterEach, describe, expect, it, vi } from "vitest";
import { ENV } from "./_core/env";
import { clearProviderHealthCache, getProviderHealth, PROVIDER_HEALTH_MANUAL_MIN_AGE_MS } from "./providerHealth";

describe("provider health checks", () => {
  afterEach(() => {
    clearProviderHealthCache();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("reports whether external providers are available", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok", { status: 200 }));
    const result = await getProviderHealth();
    const youtube = result.find(provider => provider.id === "youtube");

    expect(youtube).toMatchObject({ status: "operational", detail: "Disponible en este momento." });
    expect(youtube?.checkedAt).toEqual(expect.any(String));
    expect(fetchMock).toHaveBeenCalled();
  });

  it("caches results briefly and marks an upstream outage as unavailable", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("network down"));
    const first = await getProviderHealth();
    const callsAfterFirstCheck = fetchMock.mock.calls.length;
    const second = await getProviderHealth();

    expect(first.find(provider => provider.id === "youtube")).toMatchObject({ status: "unavailable" });
    expect(second).toEqual(first);
    expect(fetchMock).toHaveBeenCalledTimes(callsAfterFirstCheck);
  });

  it("manual refresh re-checks providers only after the minimum interval", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-09T12:00:00.000Z"));
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok", { status: 200 }));
    await getProviderHealth();
    const callsPerCheck = fetchMock.mock.calls.length;

    vi.setSystemTime(new Date(Date.now() + PROVIDER_HEALTH_MANUAL_MIN_AGE_MS - 1_000));
    await getProviderHealth({ maxAgeMs: PROVIDER_HEALTH_MANUAL_MIN_AGE_MS });
    expect(fetchMock).toHaveBeenCalledTimes(callsPerCheck);

    vi.setSystemTime(new Date(Date.now() + 2_000));
    await getProviderHealth({ maxAgeMs: PROVIDER_HEALTH_MANUAL_MIN_AGE_MS });
    expect(fetchMock).toHaveBeenCalledTimes(callsPerCheck * 2);
  });

  it("never lets a client bypass the minimum interval with a zero max age", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok", { status: 200 }));
    await getProviderHealth();
    const callsPerCheck = fetchMock.mock.calls.length;
    await getProviderHealth({ maxAgeMs: 0 });
    expect(fetchMock).toHaveBeenCalledTimes(callsPerCheck);
  });

  it("shares one in-flight check between simultaneous refreshes", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response("ok", { status: 200 }));
    const [first, second] = await Promise.all([getProviderHealth(), getProviderHealth()]);
    const configuredWithUrl = first.filter(provider => provider.status === "operational").length;

    expect(second).toEqual(first);
    expect(fetchMock).toHaveBeenCalledTimes(configuredWithUrl);
  });

  it("treats any non-5xx reply from a reachability-only service as online", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("not found", { status: 404 }));
    const result = await getProviderHealth();
    const storageConfigured = Boolean(ENV.forgeApiUrl && ENV.forgeApiKey);

    expect(result.find(provider => provider.id === "storage")?.status).toBe(storageConfigured ? "operational" : "unavailable");
    expect(result.find(provider => provider.id === "youtube")).toMatchObject({ status: "degraded" });
  });

  it("checks Twitch through its public discovery document instead of the authorize endpoint", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok", { status: 200 }));
    await getProviderHealth();
    const urls = fetchMock.mock.calls.map(([input]) => String(input));

    expect(urls.some(url => url.includes("id.twitch.tv/oauth2/authorize"))).toBe(false);
    if (ENV.twitchOAuthClientId && ENV.twitchOAuthClientSecret) {
      expect(urls).toContain("https://id.twitch.tv/oauth2/.well-known/openid-configuration");
    }
  });
});

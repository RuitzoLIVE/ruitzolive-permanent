import { afterEach, describe, expect, it, vi } from "vitest";
import { clearProviderHealthCache, getProviderHealth } from "./providerHealth";

describe("provider health checks", () => {
  afterEach(() => {
    clearProviderHealthCache();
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
});

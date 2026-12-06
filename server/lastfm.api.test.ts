import { describe, expect, it } from "vitest";

describe("Last.fm API credentials", () => {
  it("validates LASTFM_API_KEY with the public Ruitzo profile or records an external block", async () => {
    const apiKey = process.env.LASTFM_API_KEY;
    expect(apiKey, "LASTFM_API_KEY must be configured").toBeTruthy();

    const url = new URL("https://ws.audioscrobbler.com/2.0/");
    url.searchParams.set("method", "user.getinfo");
    url.searchParams.set("user", "Ruitzo");
    url.searchParams.set("api_key", apiKey as string);
    url.searchParams.set("format", "json");

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "RuitzoLIVE/1.0 (+https://ruitzolive.blogspot.com)",
      },
    });
    const payload = await response.json() as {
      user?: { name?: string };
      error?: number;
      message?: string;
    };

    if (response.status === 403 && (payload.message?.includes("Access Denied") || payload.message?.includes("Pro Required"))) {
      console.warn("[Last.fm] API key could not be verified because this test environment is blocked by Last.fm.");
      expect(response.status).toBe(403);
      return;
    }

    expect(response.ok, `Last.fm HTTP ${response.status}: ${payload.message ?? "unknown error"}`).toBe(true);
    expect(payload.error, payload.message ?? "Last.fm returned an error").toBeUndefined();
    expect(payload.user?.name?.toLowerCase()).toBe("ruitzo");
  }, 15_000);
});


import { vi } from "vitest";
import { appRouter } from "./routers";

const responseJson = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

describe("Last.fm retry policy", () => {
  it.each([
    [11, "Service Offline"],
    [16, "Temporary error"],
    [29, "Rate limit exceeded"],
  ])("retries Last.fm error %s and succeeds", async (code, message) => {
    const attempts = new Map<string, number>();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const method = new URL(String(input)).searchParams.get("method") ?? "unknown";
      const count = (attempts.get(method) ?? 0) + 1;
      attempts.set(method, count);
      if (method === "user.getTopArtists" && count === 1) {
        return responseJson({ error: code, message }, code === 29 ? 429 : 503);
      }
      if (method === "user.getTopArtists") {
        return responseJson({ topartists: { artist: [{ name: "Test Artist", playcount: "3", url: "https://last.fm/test" }] } });
      }
      if (method === "user.getTopAlbums") {
        return responseJson({ topalbums: { album: [{ name: "Test Album", artist: { name: "Test Artist" }, playcount: "2", url: "https://last.fm/album" }] } });
      }
      return responseJson({ user: { playcount: "5" } });
    }) as typeof fetch;

    try {
      const caller = appRouter.createCaller({ user: null, req: {} as any, res: {} as any });
      const result = await caller.lastfm.stats({ period: "7day" });
      expect(result.available).toBe(true);
      expect(attempts.get("user.getTopArtists")).toBe(2);
    } finally {
      globalThis.fetch = originalFetch;
    }
  }, 10_000);

  it("does not retry a non-transient API key error", async () => {
    const originalFetch = globalThis.fetch;
    const attempts = new Map<string, number>();
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const method = new URL(String(input)).searchParams.get("method") ?? "unknown";
      attempts.set(method, (attempts.get(method) ?? 0) + 1);
      return responseJson({ error: 10, message: "Invalid API key" }, 200);
    }) as typeof fetch;

    try {
      const caller = appRouter.createCaller({ user: null, req: {} as any, res: {} as any });
      const result = await caller.lastfm.stats({ period: "7day" });
      expect(result.available).toBe(false);
      expect(result.diagnostic.lastfmCode).toBe(10);
      expect([...attempts.values()]).toEqual([1, 1, 1, 1]);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

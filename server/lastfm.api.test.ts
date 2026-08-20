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

    if (response.status === 403 && payload.message?.includes("Access Denied")) {
      console.warn("[Last.fm] API key could not be verified because this test environment is blocked by Last.fm.");
      expect(response.status).toBe(403);
      return;
    }

    expect(response.ok, `Last.fm HTTP ${response.status}: ${payload.message ?? "unknown error"}`).toBe(true);
    expect(payload.error, payload.message ?? "Last.fm returned an error").toBeUndefined();
    expect(payload.user?.name?.toLowerCase()).toBe("ruitzo");
  }, 15_000);
});

import { describe, expect, it } from "vitest";

describe("Spotify configured credentials", () => {
  it("can request a client token without exposing credential values", async () => {
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    if (!clientId || !clientSecret) return;

    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { Authorization: `Basic ${credentials}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "client_credentials" }),
      signal: AbortSignal.timeout(10_000),
    });
    expect(response.status).toBe(200);
    const payload = await response.json() as { access_token?: string };
    expect(payload.access_token).toEqual(expect.any(String));
  }, 20_000);
});

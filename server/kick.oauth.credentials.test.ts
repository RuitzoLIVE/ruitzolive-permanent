import { describe, expect, it } from "vitest";

const clientId = process.env.KICK_OAUTH_CLIENT_ID ?? "";
const clientSecret = process.env.KICK_OAUTH_CLIENT_SECRET ?? "";

describe("Kick OAuth credentials", () => {
  it("accepts the configured client credentials at Kick's token endpoint", async () => {
    expect(clientId, "KICK_OAUTH_CLIENT_ID no está configurado").toBeTruthy();
    expect(clientSecret, "KICK_OAUTH_CLIENT_SECRET no está configurado").toBeTruthy();

    const response = await fetch("https://id.kick.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const payload = await response.json() as { access_token?: string; error?: string; error_description?: string };
    expect(response.status, payload.error_description ?? payload.error).toBe(200);
    expect(payload.access_token).toBeTruthy();
  }, 15_000);
});

import { describe, expect, it } from "vitest";

describe("X OAuth credentials", () => {
  it("reaches X token validation with the configured client credentials", async () => {
    const clientId = process.env.X_OAUTH_CLIENT_ID;
    const clientSecret = process.env.X_OAUTH_CLIENT_SECRET;

    expect(clientId, "X_OAUTH_CLIENT_ID must be configured").toBeTruthy();
    expect(clientSecret, "X_OAUTH_CLIENT_SECRET must be configured").toBeTruthy();

    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const response = await fetch("https://api.x.com/2/oauth2/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        code: "ruitzo-validation-code",
        grant_type: "authorization_code",
        redirect_uri: "https://ruitzolive-3udqnblu.manus.space/api/auth/x/callback",
        code_verifier: "ruitzo-validation-verifier",
      }),
    });

    const body = await response.text();
    expect(response.status, body).not.toBe(401);
    expect(response.status, body).not.toBe(403);
    expect(response.status, body).toBeGreaterThanOrEqual(400);
    expect(response.status, body).toBeLessThan(500);
  }, 15_000);
});

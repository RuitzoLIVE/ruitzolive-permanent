import { describe, expect, it } from "vitest";

const requiredKeys = [
  "AUTH0_DOMAIN",
  "AUTH0_CLIENT_ID",
  "AUTH0_CLIENT_SECRET",
  "PUBLIC_APP_URL",
] as const;

describe("Auth0 credentials", () => {
  it("accepts the configured client credentials at the Auth0 token endpoint", async () => {
    const missing = requiredKeys.filter(key => !process.env[key]);
    if (missing.length > 0) {
      throw new Error(`Missing Auth0 configuration: ${missing.join(", ")}`);
    }

    const domain = process.env.AUTH0_DOMAIN!;
    const clientId = process.env.AUTH0_CLIENT_ID!;
    const clientSecret = process.env.AUTH0_CLIENT_SECRET!;
    const publicAppUrl = process.env.PUBLIC_APP_URL!;

    const response = await fetch(`https://${domain}/oauth/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: clientId,
        client_secret: clientSecret,
        code: "ruitzolive-credentials-validation-only",
        redirect_uri: `${publicAppUrl}/api/auth/auth0/callback`,
      }),
    });

    const payload = (await response.json()) as { error?: string };

    // The intentionally fake code must fail, but valid client credentials must
    // not be rejected as invalid_client. No token or secret is printed.
    expect([400, 403]).toContain(response.status);
    expect(payload.error).not.toBe("invalid_client");
    expect(["invalid_grant", "invalid_request"]).toContain(payload.error);
  });
});

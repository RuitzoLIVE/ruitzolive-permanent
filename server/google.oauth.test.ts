import { describe, expect, it } from "vitest";

const googleClientId = process.env.GOOGLE_OAUTH_CLIENT_ID ?? "";
const googleClientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET ?? "";

describe("Google OAuth configuration", () => {
  it(
    "accepts the configured client credentials at Google's token endpoint",
    async () => {
      expect(googleClientId, "GOOGLE_OAUTH_CLIENT_ID is not configured").toBeTruthy();
      expect(
        googleClientSecret,
        "GOOGLE_OAUTH_CLIENT_SECRET is not configured",
      ).toBeTruthy();

      const response = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: googleClientId,
          client_secret: googleClientSecret,
          code: "ruitzolive-credential-check",
          grant_type: "authorization_code",
          redirect_uri:
            "https://ruitzolive-3udqnblu.manus.space/api/auth/google/callback",
        }),
        signal: AbortSignal.timeout(10_000),
      });

      const payload = (await response.json()) as {
        error?: string;
        error_description?: string;
      };

      // The authorization code is deliberately invalid and must be rejected.
      // A valid client pair reaches grant validation; invalid credentials fail
      // earlier with invalid_client/unauthorized_client.
      expect(response.status).toBe(400);
      expect(payload.error).not.toBe("invalid_client");
      expect(payload.error).not.toBe("unauthorized_client");
      expect(payload.error).toBe("invalid_grant");
    },
    15_000,
  );
});

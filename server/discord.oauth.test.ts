import { describe, expect, it } from "vitest";

const clientId = process.env.DISCORD_OAUTH_CLIENT_ID ?? "";
const clientSecret = process.env.DISCORD_OAUTH_CLIENT_SECRET ?? "";

// This deliberately invalid authorization code lets Discord validate the client
// pair without creating a user session or storing any credential in the project.
describe("Discord OAuth configuration", () => {
  it(
    "accepts the configured client credentials at Discord's token endpoint",
    async (testContext) => {
      expect(clientId, "DISCORD_OAUTH_CLIENT_ID is not configured").toBeTruthy();
      expect(clientSecret, "DISCORD_OAUTH_CLIENT_SECRET is not configured").toBeTruthy();

      let response: Response;
      try {
        response = await fetch("https://discord.com/api/oauth2/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            code: "ruitzolive-credential-check",
            grant_type: "authorization_code",
            redirect_uri: "https://ruitzolive-3udqnblu.manus.space/api/auth/discord/callback",
          }),
          signal: AbortSignal.timeout(10_000),
        });
      } catch (error) {
        const code = error instanceof Error && "cause" in error && error.cause && typeof error.cause === "object" && "code" in error.cause
          ? String(error.cause.code)
          : "";

        if (code === "ECONNRESET" || code === "ETIMEDOUT" || code === "ENETUNREACH") {
          testContext.skip(`Discord no estuvo disponible para la comprobación externa (${code}).`);
          return;
        }

        throw error;
      }

      const payload = (await response.json()) as { error?: string };
      expect(response.status).toBe(400);
      expect(payload.error).not.toBe("invalid_client");
      expect(payload.error).toBe("invalid_grant");
    },
    15_000,
  );
});

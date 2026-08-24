import { describe, expect, it } from "vitest";

const twitchClientId = process.env.TWITCH_OAUTH_CLIENT_ID ?? "";
const twitchClientSecret = process.env.TWITCH_OAUTH_CLIENT_SECRET ?? "";

describe("Twitch OAuth configuration", () => {
  it(
    "accepts the configured confidential-client credentials at Twitch's token endpoint",
    async () => {
      expect(twitchClientId, "TWITCH_OAUTH_CLIENT_ID is not configured").toBeTruthy();
      expect(twitchClientSecret, "TWITCH_OAUTH_CLIENT_SECRET is not configured").toBeTruthy();

      const response = await fetch("https://id.twitch.tv/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: twitchClientId,
          client_secret: twitchClientSecret,
          grant_type: "client_credentials",
        }),
        signal: AbortSignal.timeout(10_000),
      });

      const payload = (await response.json()) as { access_token?: string; token_type?: string; message?: string };
      expect(response.status, payload.message).toBe(200);
      expect(payload.access_token).toBeTruthy();
      expect(payload.token_type).toBe("bearer");
    },
    15_000,
  );
});

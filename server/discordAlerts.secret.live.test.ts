import { describe, expect, it } from "vitest";
import { verifyDiscordAlertWebhook } from "./discordAlerts";

describe("credencial real del webhook Discord", () => {
  it.skipIf(process.env.RUN_DISCORD_WEBHOOK_LIVE_TEST !== "true")("acepta una alerta de verificación sanitizada", async () => {
    await expect(verifyDiscordAlertWebhook()).resolves.toBe(true);
  });
});

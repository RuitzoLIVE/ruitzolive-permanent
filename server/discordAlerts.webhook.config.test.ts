import { describe, expect, it } from "vitest";
import { ENV } from "./_core/env";
import { isDiscordWebhookUrl, normalizeDiscordHandle } from "./discordAlerts";

/**
 * Valida la configuración real sin publicar nada: un GET al webhook devuelve
 * sus metadatos y responde 401/404 si la URL o el token no sirven.
 */
describe("configuración real del webhook de avisos", () => {
  it("el webhook existe y acepta el token configurado", async () => {
    expect(isDiscordWebhookUrl(ENV.discordAlertWebhookUrl)).toBe(true);
    const response = await fetch(ENV.discordAlertWebhookUrl, { signal: AbortSignal.timeout(15_000) });
    expect(response.status, `Discord respondió ${response.status}`).toBe(200);
    const webhook = await response.json() as { id?: string; channel_id?: string };
    expect(webhook.id).toMatch(/^\d+$/);
    expect(ENV.discordAlertWebhookUrl).toContain(`/webhooks/${webhook.id}/`);
    expect(webhook.channel_id).toMatch(/^\d+$/);
  }, 20_000);

  it("menciona por handle de Discord y no por ID", () => {
    expect(normalizeDiscordHandle(ENV.discordAlertMentionHandle)).toBe("ruitzolive");
  });
});

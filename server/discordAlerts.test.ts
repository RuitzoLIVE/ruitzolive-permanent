import { describe, expect, it, vi } from "vitest";
import {
  createDiscordAlertDispatcher,
  getAlertSeverity,
  getAlertSeverityPolicy,
  isDiscordWebhookUrl,
  sanitizeAlertPath,
} from "./discordAlerts";

describe("alertas Discord sanitizadas", () => {
  it("reduce rutas desconocidas y elimina parámetros", () => {
    expect(sanitizeAlertPath("/cuenta?email=private@example.com#token")).toBe("/cuenta");
    expect(sanitizeAlertPath("/users/123456789")).toBe("/otra");
  });

  it("acepta solo URLs HTTPS de webhook Discord", () => {
    expect(isDiscordWebhookUrl("https://discord.com/api/webhooks/123456/token-value")).toBe(true);
    expect(isDiscordWebhookUrl("https://example.com/api/webhooks/123456/token-value")).toBe(false);
  });

  it("envía un payload fijo, sin datos de ruta sensibles ni menciones", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    const send = createDiscordAlertDispatcher({
      webhookUrl: () => "https://discord.com/api/webhooks/123456/token-value",
      fetchImpl,
      now: () => new Date("2026-08-26T12:00:00.000Z"),
    });

    await expect(send({ source: "client", kind: "client_render_error", pathname: "/cuenta?email=private@example.com" })).resolves.toBe(true);
    const body = JSON.parse(fetchImpl.mock.calls[0][1].body);
    expect(body.content).toContain("Ruta: /cuenta");
    expect(body.content).not.toContain("private@example.com");
    expect(body.allowed_mentions).toEqual({ parse: [] });
  });

  it("deduplica alertas idénticas", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    const send = createDiscordAlertDispatcher({
      webhookUrl: () => "https://discord.com/api/webhooks/123456/token-value",
      fetchImpl,
      now: () => new Date("2026-08-26T12:00:00.000Z"),
    });

    await send({ source: "server", kind: "server_runtime_error", pathname: "/" });
    await expect(send({ source: "server", kind: "server_runtime_error", pathname: "/" })).resolves.toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("clasifica cada incidente con una severidad y umbral explícitos", () => {
    expect(getAlertSeverity("server_unhandled_rejection")).toBe("critical");
    expect(getAlertSeverity("server_runtime_error")).toBe("high");
    expect(getAlertSeverity("client_render_error")).toBe("medium");
    expect(getAlertSeverity("webhook_verification")).toBe("info");
    expect(getAlertSeverityPolicy("server_startup_error")).toMatchObject({
      label: "CRÍTICA",
      dedupWindowMs: 120_000,
      maxPerMinute: 3,
    });
  });

  it("destaca una alerta crítica y no deja que alertas medias consuman su presupuesto", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    let timestamp = new Date("2026-08-26T12:00:00.000Z");
    const send = createDiscordAlertDispatcher({
      webhookUrl: () => "https://discord.com/api/webhooks/123456/token-value",
      fetchImpl,
      now: () => timestamp,
    });

    await send({ source: "client", kind: "client_render_error", pathname: "/" });
    timestamp = new Date("2026-08-26T12:00:01.000Z");
    await send({ source: "client", kind: "client_render_error", pathname: "/cuenta" });
    timestamp = new Date("2026-08-26T12:00:02.000Z");
    await send({ source: "server", kind: "server_unhandled_rejection", pathname: "/" });

    const criticalBody = JSON.parse(fetchImpl.mock.calls[2][1].body);
    expect(criticalBody.content).toContain("🚨 **RuitzoLIVE · alerta CRÍTICA**");
    expect(criticalBody.content).toContain("Prioridad: Atención inmediata");
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });
});

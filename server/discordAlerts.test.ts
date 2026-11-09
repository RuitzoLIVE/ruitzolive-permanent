import { describe, expect, it, vi } from "vitest";
const notifyOwner = vi.hoisted(() => vi.fn().mockResolvedValue(true));
vi.mock("./_core/notification", () => ({ notifyOwner }));
import {
  buildDiscordEmbed,
  createDiscordAlertDispatcher,
  getAlertSeverity,
  getAlertSeverityPolicy,
  isDiscordWebhookUrl,
  SAFE_PATHS,
  sanitizeAlertPath,
} from "./discordAlerts";
import { SITE_UPDATE_CATALOG } from "./siteUpdateCatalog";

describe("alertas Discord sanitizadas", () => {
  it("usa el canal alternativo solo para una alerta crítica si el webhook es inválido", async () => {
    notifyOwner.mockClear().mockResolvedValue(true);
    const send = createDiscordAlertDispatcher({ webhookUrl: () => "https://discord.com/api/webhooks/invalid", ownerNotifier: notifyOwner });

    await expect(send({ source: "server", kind: "server_unhandled_rejection", pathname: "/playlistbyruitzomusic" })).resolves.toBe(true);
    expect(notifyOwner).toHaveBeenCalledWith(expect.objectContaining({ title: "Alerta crítica · El sitio encontró un problema inesperado" }));
    expect(notifyOwner.mock.calls[0][0].content).toContain("/playlistbyruitzomusic");
  });

  it("no usa el canal alternativo para errores no críticos", async () => {
    notifyOwner.mockClear().mockResolvedValue(true);
    const send = createDiscordAlertDispatcher({ webhookUrl: () => "https://discord.com/api/webhooks/invalid", ownerNotifier: notifyOwner });

    await expect(send({ source: "server", kind: "server_runtime_error", pathname: "/" })).resolves.toBe(false);
    expect(notifyOwner).not.toHaveBeenCalled();
  });

  it("deduplica el respaldo crítico durante la ventana de la alerta", async () => {
    notifyOwner.mockClear().mockResolvedValue(true);
    const send = createDiscordAlertDispatcher({ webhookUrl: () => "https://discord.com/api/webhooks/invalid", ownerNotifier: notifyOwner });

    await send({ source: "server", kind: "server_startup_error", pathname: "/" });
    await expect(send({ source: "server", kind: "server_startup_error", pathname: "/" })).resolves.toBe(false);
    expect(notifyOwner).toHaveBeenCalledTimes(1);
  });

  it("reduce rutas desconocidas y elimina parámetros", () => {
    expect(sanitizeAlertPath("/cuenta?email=private@example.com#token")).toBe("/cuenta");
    expect(sanitizeAlertPath("/users/123456789")).toBe("/otra");
  });

  it("conserva las rutas públicas y alias registrados por la aplicación", () => {
    expect(SAFE_PATHS).toEqual(new Set([
      "/",
      "/cuenta",
      "/estado",
      "/login",
      "/redes",
      "/media",
      "/ruitzolistening",
      "/playlistbyruitzomusic",
      "/terminos-de-servicio",
      "/politica-de-Privacidad",
      "/politica-de-privacidad",
      "/404",
    ]));
    expect(sanitizeAlertPath("/playlistbyruitzomusic")).toBe("/playlistbyruitzomusic");
    expect(sanitizeAlertPath("/politica-de-privacidad")).toBe("/politica-de-privacidad");
    expect(sanitizeAlertPath("/404")).toBe("/404");
  });

  it("acepta solo URLs HTTPS de webhook Discord", () => {
    expect(isDiscordWebhookUrl("https://discord.com/api/webhooks/123456/token-value")).toBe(true);
    expect(isDiscordWebhookUrl("https://example.com/api/webhooks/123456/token-value")).toBe(false);
  });

  it("envía un embed Issue sin parámetros privados, contenido plano ni menciones", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    const send = createDiscordAlertDispatcher({
      webhookUrl: () => "https://discord.com/api/webhooks/123456/token-value",
      fetchImpl,
      now: () => new Date("2026-08-26T12:00:00.000Z"),
    });

    await expect(send({ source: "client", kind: "client_render_error", pathname: "/cuenta?email=private@example.com" })).resolves.toBe(true);
    const body = JSON.parse(fetchImpl.mock.calls[0][1].body);
    expect(body.content).toBeUndefined();
    expect(body.embeds).toHaveLength(1);
    expect(body.embeds[0].title).toBe("Problema · MEDIA");
    expect(JSON.stringify(body)).toContain("/cuenta");
    expect(JSON.stringify(body)).not.toContain("private@example.com");
    expect(JSON.stringify(body)).not.toContain("token-value");
    expect(body.allowed_mentions).toEqual({ parse: [] });
  });

  it("construye categorías Novedad y Corrección con resúmenes cerrados", () => {
    const timestamp = new Date("2026-08-26T12:00:00.000Z");
    const news = buildDiscordEmbed({ category: "news", update: SITE_UPDATE_CATALOG.discord_embeds_and_categories }, timestamp);
    const fix = buildDiscordEmbed({ category: "fix", update: SITE_UPDATE_CATALOG.discord_delivery_automation }, timestamp);

    expect(news.title).toContain("Novedad · Avisos Discord estructurados");
    expect(fix.title).toContain("Corrección · Entrega de avisos operativos automatizada");
    expect(news.color).not.toBe(fix.color);
    expect(news.fields.find(field => field.name === "Resumen de actualización")?.value).toContain("categorías separadas");
    expect(JSON.stringify(news)).not.toMatch(/token|correo|account|stack|exception/i);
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

  it("mantiene aislado el presupuesto crítico frente a alertas medias y novedades", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    let timestamp = new Date("2026-08-26T12:00:00.000Z");
    const send = createDiscordAlertDispatcher({
      webhookUrl: () => "https://discord.com/api/webhooks/123456/token-value",
      fetchImpl,
      now: () => timestamp,
    });

    await send({ source: "client", kind: "client_render_error", pathname: "/" });
    timestamp = new Date("2026-08-26T12:00:01.000Z");
    await send({ category: "news", update: SITE_UPDATE_CATALOG.discord_embeds_and_categories });
    timestamp = new Date("2026-08-26T12:00:02.000Z");
    await send({ source: "server", kind: "server_unhandled_rejection", pathname: "/" });

    const criticalBody = JSON.parse(fetchImpl.mock.calls[2][1].body);
    expect(criticalBody.embeds[0].title).toBe("Problema · CRÍTICA");
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it("respeta Retry-After sin reintentos agresivos", async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(new Response("{}", { status: 429, headers: { "retry-after": "30" } }))
      .mockResolvedValue(new Response("{}", { status: 200 }));
    let timestamp = new Date("2026-08-26T12:00:00.000Z");
    const send = createDiscordAlertDispatcher({
      webhookUrl: () => "https://discord.com/api/webhooks/123456/token-value",
      fetchImpl,
      now: () => timestamp,
    });

    await expect(send({ source: "server", kind: "server_runtime_error", pathname: "/" })).resolves.toBe(false);
    timestamp = new Date("2026-08-26T12:00:10.000Z");
    await expect(send({ source: "server", kind: "server_runtime_error", pathname: "/cuenta" })).resolves.toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});

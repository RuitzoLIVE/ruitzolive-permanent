import { describe, expect, it, vi } from "vitest";
const notifyOwner = vi.hoisted(() => vi.fn().mockResolvedValue(true));
vi.mock("./_core/notification", () => ({ notifyOwner }));
import {
  ALERT_ICON_URLS,
  buildDiscordEmbed,
  buildDiscordPayload,
  createDiscordAlertDispatcher,
  createHandleMentionResolver,
  getAlertSeverity,
  getAlertSeverityPolicy,
  isDiscordWebhookUrl,
  normalizeDiscordHandle,
  SAFE_PATHS,
  SITE_LOGO_URL,
  sanitizeAlertPath,
} from "./discordAlerts";
import { SITE_UPDATE_CATALOG } from "./siteUpdateCatalog";

describe("alertas Discord sanitizadas", () => {
  it("usa el canal alternativo solo para una alerta crítica si el webhook es inválido", async () => {
    notifyOwner.mockClear().mockResolvedValue(true);
    const send = createDiscordAlertDispatcher({ webhookUrl: () => "https://discord.com/api/webhooks/invalid", ownerNotifier: notifyOwner });

    await expect(send({ source: "server", kind: "server_unhandled_rejection", pathname: "/playlistbyruitzomusic" })).resolves.toBe(true);
    expect(notifyOwner).toHaveBeenCalledWith(expect.objectContaining({ title: "Alerta crítica · Problema inesperado en el servidor" }));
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
      "/acercaderuitzo",
      "/blog",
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

  it("envía un aviso visual con icono, logo y mención a @ruitzolive sin datos privados", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    const send = createDiscordAlertDispatcher({
      webhookUrl: () => "https://discord.com/api/webhooks/123456/token-value",
      fetchImpl,
      now: () => new Date("2026-08-26T12:00:00.000Z"),
      mentionHandle: () => "ruitzolive",
      resolveMentionUserId: async () => "673443915180802069",
    });
    await expect(send({ source: "client", kind: "client_render_error", pathname: "/cuenta?email=private@example.com" })).resolves.toBe(true);
    const body = JSON.parse(fetchImpl.mock.calls[0][1].body);
    expect(body.content).toBe("<@673443915180802069> 🟡 **Alerta media** · Una página no se mostró bien");
    expect(body.allowed_mentions).toEqual({ parse: [], users: ["673443915180802069"] });
    const [embed] = body.embeds;
    expect(embed.author).toMatchObject({ name: "Problema detectado", icon_url: SITE_LOGO_URL });
    expect(embed.title).toBe("Una página no se mostró bien");
    expect(embed.thumbnail.url).toBe(ALERT_ICON_URLS.client_render_error);
    expect(embed.footer).toEqual({ text: "RuitzoLIVE" });
    expect(embed.fields.map((field: { name: string }) => field.name)).toEqual(["Gravedad", "Sección"]);
    expect(JSON.stringify(body)).toContain("/cuenta");
    expect(JSON.stringify(body)).not.toMatch(/private@example\.com|token-value|omitidos|Datos sensibles|excepción|Dónde ocurrió|Evento/);
  });

  it("muestra el handle como texto y bloquea toda mención si la cuenta no está vinculada", () => {
    const payload = buildDiscordPayload(
      { source: "server", kind: "server_startup_error", pathname: "/" },
      new Date("2026-08-26T12:00:00.000Z"),
      { handle: "@RuitzoLIVE", userId: null },
    );
    expect(payload.content).toBe("@ruitzolive 🔴 **Alerta crítica** · El sitio no pudo encenderse");
    expect(payload.allowed_mentions).toEqual({ parse: [] });
    expect(payload.embeds[0].fields.find(field => field.name === "Sección")?.value).toBe("Servidor");
    const check = buildDiscordEmbed({ source: "server", kind: "webhook_verification", pathname: "/" }, new Date("2026-08-26T12:00:00.000Z"));
    expect(check.author.name).toBe("Comprobación del canal");
  });

  it("no acepta handles inválidos ni IDs malformados como mención", () => {
    expect(normalizeDiscordHandle("@everyone y más")).toBeNull();
    const payload = buildDiscordPayload(
      { source: "client", kind: "client_resource_error", pathname: "/media" },
      new Date("2026-08-26T12:00:00.000Z"),
      { handle: "ruitzolive", userId: "<@&123>" },
    );
    expect(payload.content).toBe("@ruitzolive 🔵 **Aviso informativo** · Contenido externo sin cargar");
    expect(payload.allowed_mentions).toEqual({ parse: [] });
  });

  it("resuelve el handle una vez y reutiliza la cuenta durante unos minutos", async () => {
    const lookup = vi.fn().mockResolvedValue("673443915180802069");
    let clock = 0;
    const resolve = createHandleMentionResolver({ handle: () => "ruitzolive", lookup, now: () => clock });
    await expect(resolve()).resolves.toBe("673443915180802069");
    clock = 5 * 60_000;
    await expect(resolve()).resolves.toBe("673443915180802069");
    expect(lookup).toHaveBeenCalledTimes(1);
    expect(lookup).toHaveBeenCalledWith("ruitzolive");
    clock = 11 * 60_000;
    await resolve();
    expect(lookup).toHaveBeenCalledTimes(2);
  });

  it("construye categorías Novedad y Corrección con su propio icono", () => {
    const timestamp = new Date("2026-08-26T12:00:00.000Z");
    const news = buildDiscordEmbed({ category: "news", update: SITE_UPDATE_CATALOG.discord_embeds_and_categories }, timestamp);
    const fix = buildDiscordEmbed({ category: "fix", update: SITE_UPDATE_CATALOG.discord_delivery_automation }, timestamp);
    expect(news.author.name).toBe("Novedad");
    expect(news.title).toBe("Avisos Discord estructurados");
    expect(fix.author.name).toBe("Corrección");
    expect(fix.title).toBe("Entrega de avisos operativos automatizada");
    expect(news.color).not.toBe(fix.color);
    expect(news.thumbnail.url).toBe(ALERT_ICON_URLS.news);
    expect(fix.thumbnail.url).toBe(ALERT_ICON_URLS.fix);
    expect(news.description).toContain("categorías separadas");
    expect(news.footer).toEqual({ text: "RuitzoLIVE" });
    expect(buildDiscordPayload({ category: "fix", update: SITE_UPDATE_CATALOG.discord_delivery_automation }, timestamp, { handle: "ruitzolive" }).content)
      .toBe("@ruitzolive 🛠️ **Corrección** · Entrega de avisos operativos automatizada");
    expect(JSON.stringify(news)).not.toMatch(/token|correo|account|stack|exception|sanitizada/i);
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
    expect(criticalBody.embeds[0].author.name).toBe("Problema detectado");
    expect(criticalBody.embeds[0].fields[0].value).toBe("🔴 Crítica · Atención inmediata");
    expect(criticalBody.embeds[0].thumbnail.url).toBe(ALERT_ICON_URLS.server_unhandled_rejection);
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

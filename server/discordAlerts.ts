import { ENV } from "./_core/env";
import { notifyOwner } from "./_core/notification";
import type { SiteUpdateCategory, SiteUpdateDefinition } from "./siteUpdateCatalog";

export const ALERT_KINDS = [
  "client_render_error",
  "client_runtime_error",
  "client_resource_error",
  "client_trpc_error",
  "server_trpc_error",
  "server_runtime_error",
  "server_unhandled_rejection",
  "server_startup_error",
  "webhook_verification",
] as const;

export const ALERT_SEVERITIES = ["critical", "high", "medium", "info"] as const;

export type AlertKind = typeof ALERT_KINDS[number];
export type AlertSeverity = typeof ALERT_SEVERITIES[number];
export type AlertSource = "client" | "server";
export type AlertInput = { source: AlertSource; kind: AlertKind; pathname?: string };
export type SiteUpdateAlertInput = {
  category: SiteUpdateCategory;
  update: SiteUpdateDefinition;
};

type DiscordNotificationInput = AlertInput | SiteUpdateAlertInput;
type AlertDispatcherOptions = {
  webhookUrl: () => string;
  fetchImpl?: typeof fetch;
  now?: () => Date;
  ownerNotifier?: typeof notifyOwner;
  /** Handle público de Discord que se menciona en cada aviso (sin @). */
  mentionHandle?: () => string;
  /** Traduce el handle a la cuenta de Discord vinculada; Discord solo notifica así. */
  resolveMentionUserId?: () => Promise<string | null>;
};

type SeverityPolicy = {
  label: "CRÍTICA" | "ALTA" | "MEDIA" | "INFORMATIVA";
  name: "Crítica" | "Alta" | "Media" | "Informativa";
  emoji: string;
  /** Encabezado de la notificación, con concordancia correcta. */
  headline: string;
  priority: string;
  dedupWindowMs: number;
  maxPerMinute: number;
};

type DeliveryPolicy = Pick<SeverityPolicy, "dedupWindowMs" | "maxPerMinute">;

const SEVERITY_BY_KIND: Record<AlertKind, AlertSeverity> = {
  server_startup_error: "critical",
  server_unhandled_rejection: "critical",
  server_runtime_error: "high",
  server_trpc_error: "high",
  client_render_error: "medium",
  client_runtime_error: "medium",
  client_trpc_error: "medium",
  client_resource_error: "info",
  webhook_verification: "info",
};

const SEVERITY_POLICIES: Record<AlertSeverity, SeverityPolicy> = {
  critical: { label: "CRÍTICA", name: "Crítica", emoji: "🔴", headline: "Alerta crítica", priority: "Atención inmediata", dedupWindowMs: 2 * 60 * 1000, maxPerMinute: 3 },
  high: { label: "ALTA", name: "Alta", emoji: "🟠", headline: "Alerta alta", priority: "Revisar pronto", dedupWindowMs: 5 * 60 * 1000, maxPerMinute: 4 },
  medium: { label: "MEDIA", name: "Media", emoji: "🟡", headline: "Alerta media", priority: "Revisar si se repite", dedupWindowMs: 15 * 60 * 1000, maxPerMinute: 2 },
  info: { label: "INFORMATIVA", name: "Informativa", emoji: "🔵", headline: "Aviso informativo", priority: "Solo seguimiento", dedupWindowMs: 60 * 60 * 1000, maxPerMinute: 1 },
};

const UPDATE_POLICY: DeliveryPolicy = { dedupWindowMs: 24 * 60 * 60 * 1000, maxPerMinute: 3 };

const EMBED_COLORS = {
  critical: 0xed4245,
  high: 0xff7a45,
  medium: 0xfee75c,
  info: 0x5865f2,
  news: 0xc7ff2f,
  fix: 0x3ba1ff,
} as const;

/** Dominio público desde el que Discord descarga logo e iconos de cada aviso. */
export const PUBLIC_SITE_ORIGIN = "https://ruitzolive-3udqnblu.manus.space";
const storageAsset = (file: string) => `${PUBLIC_SITE_ORIGIN}/manus-storage/${file}`;
export const SITE_LOGO_URL = storageAsset("ruitzolive-mark_01ae0e9b.png");
const STATUS_PAGE_URL = `${PUBLIC_SITE_ORIGIN}/estado`;

/** Icono informativo por tipo de aviso (generados a partir de Lucide, el set del sitio). */
export const ALERT_ICON_URLS: Record<AlertKind | SiteUpdateCategory, string> = {
  client_render_error: storageAsset("ruitzolive-alert-render-error_b057fcc8.png"),
  client_runtime_error: storageAsset("ruitzolive-alert-runtime-error_f32a16b1.png"),
  client_resource_error: storageAsset("ruitzolive-alert-resource-error_18b747ce.png"),
  client_trpc_error: storageAsset("ruitzolive-alert-action-error_f11450ad.png"),
  server_trpc_error: storageAsset("ruitzolive-alert-server-action-error_712ecfb1.png"),
  server_runtime_error: storageAsset("ruitzolive-alert-server-error_dbc77782.png"),
  server_unhandled_rejection: storageAsset("ruitzolive-alert-server-unexpected_e60d4ca2.png"),
  server_startup_error: storageAsset("ruitzolive-alert-server-startup_8ddacbed.png"),
  webhook_verification: storageAsset("ruitzolive-alert-webhook-check_88be4377.png"),
  news: storageAsset("ruitzolive-alert-news_0e59a8a7.png"),
  fix: storageAsset("ruitzolive-alert-fix_f62ffffd.png"),
};

const EVENT_COPY: Record<AlertKind, { title: string; description: string }> = {
  client_render_error: { title: "Una página no se mostró bien", description: "Un visitante abrió una sección que no terminó de cargarse." },
  client_runtime_error: { title: "Fallo dentro de una página", description: "Una sección dejó de responder mientras alguien la usaba." },
  client_resource_error: { title: "Contenido externo sin cargar", description: "Una imagen, video o widget de otra plataforma no se pudo mostrar." },
  client_trpc_error: { title: "Una acción no se completó", description: "Un visitante intentó hacer algo y el sitio no pudo terminarlo." },
  server_trpc_error: { title: "El servidor no completó una acción", description: "Una petición llegó al servidor, pero no pudo resolverse." },
  server_runtime_error: { title: "Error en el servidor", description: "El servidor encontró un problema mientras atendía el sitio." },
  server_unhandled_rejection: { title: "Problema inesperado en el servidor", description: "El servidor tuvo un fallo que no estaba previsto. Conviene revisarlo cuanto antes." },
  server_startup_error: { title: "El sitio no pudo encenderse", description: "El servidor no arrancó. Es posible que el sitio no esté disponible." },
  webhook_verification: { title: "Prueba del canal de avisos", description: "Si ves este mensaje, los avisos del sitio llegan correctamente a Discord." },
};

export const SAFE_PATHS = new Set([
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
]);

const SECTION_NAMES: Record<string, string> = {
  "/": "Portada",
  "/cuenta": "Cuenta",
  "/estado": "Estado",
  "/login": "Inicio de sesión",
  "/redes": "Redes",
  "/media": "Media",
  "/ruitzolistening": "Listening",
  "/playlistbyruitzomusic": "Playlists",
  "/acercaderuitzo": "Sobre Ruitzo",
  "/blog": "Blog",
  "/terminos-de-servicio": "Términos de servicio",
  "/politica-de-Privacidad": "Política de privacidad",
  "/politica-de-privacidad": "Política de privacidad",
  "/404": "Página no encontrada",
};

type DiscordEmbed = {
  author: { name: string; icon_url: string; url: string };
  title: string;
  url: string;
  description: string;
  color: number;
  thumbnail: { url: string };
  fields: Array<{ name: string; value: string; inline?: boolean }>;
  footer: { text: string; icon_url?: string };
  timestamp: string;
};

export type DiscordWebhookPayload = {
  content?: string;
  embeds: [DiscordEmbed];
  allowed_mentions: { parse: []; users?: [string] };
};

type DispatchMetadata = {
  embed: DiscordEmbed;
  headline: string;
  fingerprint: string;
  budgetKey: string;
  policy: DeliveryPolicy;
};

const SNOWFLAKE = /^\d{17,20}$/;
const DISCORD_HANDLE = /^[a-z0-9_.]{2,32}$/;

export function getAlertSeverity(kind: AlertKind): AlertSeverity {
  return SEVERITY_BY_KIND[kind];
}

export function getAlertSeverityPolicy(kind: AlertKind): SeverityPolicy {
  return SEVERITY_POLICIES[getAlertSeverity(kind)];
}

export function sanitizeAlertPath(value?: string): string {
  if (!value) return "/";
  try {
    const pathname = new URL(value, "https://ruitzolive.invalid").pathname;
    return SAFE_PATHS.has(pathname) ? pathname : "/otra";
  } catch {
    return "/otra";
  }
}

export function normalizeDiscordHandle(value: string): string | null {
  const handle = value.trim().replace(/^@/, "").toLowerCase();
  return DISCORD_HANDLE.test(handle) ? handle : null;
}

export function isDiscordWebhookUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "discord.com" && /^\/api\/webhooks\/\d+\/[^/]+$/.test(url.pathname);
  } catch {
    return false;
  }
}

function isSiteUpdate(input: DiscordNotificationInput): input is SiteUpdateAlertInput {
  return "update" in input;
}

function describeSection(input: AlertInput, safePath: string): string {
  if (input.source === "server" && (safePath === "/" || safePath === "/otra")) return "Servidor";
  if (safePath === "/otra") return "Otra sección";
  return `[${SECTION_NAMES[safePath] ?? safePath}](${PUBLIC_SITE_ORIGIN}${safePath})`;
}

function buildIssueEmbed(input: AlertInput, timestamp: Date): DispatchMetadata {
  const severity = getAlertSeverity(input.kind);
  const policy = SEVERITY_POLICIES[severity];
  const safePath = sanitizeAlertPath(input.pathname);
  const copy = EVENT_COPY[input.kind];
  return {
    embed: {
      author: { name: input.kind === "webhook_verification" ? "Comprobación del canal" : "Problema detectado", icon_url: SITE_LOGO_URL, url: PUBLIC_SITE_ORIGIN },
      title: copy.title,
      url: STATUS_PAGE_URL,
      description: copy.description,
      color: EMBED_COLORS[severity],
      thumbnail: { url: ALERT_ICON_URLS[input.kind] },
      fields: [
        { name: "Gravedad", value: `${policy.emoji} ${policy.name} · ${policy.priority}`, inline: true },
        { name: "Sección", value: describeSection(input, safePath), inline: true },
      ],
      footer: { text: "RuitzoLIVE" },
      timestamp: timestamp.toISOString(),
    },
    headline: `${policy.emoji} **${policy.headline}** · ${copy.title}`,
    fingerprint: `issue:${input.source}:${input.kind}:${safePath}`,
    budgetKey: `issue:${severity}`,
    policy,
  };
}

function buildSiteUpdateEmbed(input: SiteUpdateAlertInput, timestamp: Date): DispatchMetadata {
  const isNews = input.category === "news";
  return {
    embed: {
      author: { name: isNews ? "Novedad" : "Corrección", icon_url: SITE_LOGO_URL, url: PUBLIC_SITE_ORIGIN },
      title: input.update.title,
      url: STATUS_PAGE_URL,
      description: input.update.summary.map(item => `• ${item}`).join("\n"),
      color: EMBED_COLORS[input.category],
      thumbnail: { url: ALERT_ICON_URLS[input.category] },
      fields: [{ name: "Área", value: input.update.area, inline: true }],
      footer: { text: "RuitzoLIVE" },
      timestamp: timestamp.toISOString(),
    },
    headline: `${isNews ? "✨ **Novedad**" : "🛠️ **Corrección**"} · ${input.update.title}`,
    fingerprint: `update:${input.category}:${input.update.releaseKey}`,
    budgetKey: `update:${input.category}`,
    policy: UPDATE_POLICY,
  };
}

function buildMetadata(input: DiscordNotificationInput, timestamp: Date): DispatchMetadata {
  return isSiteUpdate(input) ? buildSiteUpdateEmbed(input, timestamp) : buildIssueEmbed(input, timestamp);
}

export function buildDiscordEmbed(input: DiscordNotificationInput, timestamp: Date): DiscordEmbed {
  return buildMetadata(input, timestamp).embed;
}

/**
 * La mención solo notifica con el formato interno de Discord; en el canal se ve
 * como @handle. Sin cuenta resuelta se escribe el handle como texto y no se
 * permite ninguna otra mención (@everyone, roles ni usuarios ajenos).
 */
export function buildDiscordPayload(
  input: DiscordNotificationInput,
  timestamp: Date,
  mention: { handle?: string | null; userId?: string | null } = {},
): DiscordWebhookPayload {
  const metadata = buildMetadata(input, timestamp);
  const userId = mention.userId && SNOWFLAKE.test(mention.userId) ? mention.userId : null;
  const handle = mention.handle ? normalizeDiscordHandle(mention.handle) : null;
  const prefix = userId ? `<@${userId}>` : handle ? `@${handle}` : "";
  return {
    ...(prefix ? { content: `${prefix} ${metadata.headline}` } : {}),
    embeds: [metadata.embed],
    allowed_mentions: userId ? { parse: [], users: [userId] } : { parse: [] },
  };
}

/** Resuelve el handle configurado con caché breve para no consultar la base en cada aviso. */
export function createHandleMentionResolver(options: {
  handle: () => string;
  lookup: (handle: string) => Promise<string | null>;
  now?: () => number;
}) {
  let cached: { handle: string; userId: string | null; expiresAt: number } | null = null;
  return async (): Promise<string | null> => {
    const handle = normalizeDiscordHandle(options.handle());
    if (!handle) return null;
    const current = (options.now ?? Date.now)();
    if (cached && cached.handle === handle && cached.expiresAt > current) return cached.userId;
    let userId: string | null = null;
    try {
      userId = await options.lookup(handle);
    } catch {
      userId = null;
    }
    if (userId && !SNOWFLAKE.test(userId)) userId = null;
    cached = { handle, userId, expiresAt: current + (userId ? 10 * 60_000 : 60_000) };
    return userId;
  };
}

export function createDiscordAlertDispatcher(options: AlertDispatcherOptions) {
  const delivered = new Map<string, number>();
  const fallbackDelivered = new Map<string, number>();
  const fallbackRecent = new Map<string, number[]>();
  const recentByBudget = new Map<string, number[]>();
  let disabled = false;
  let retryNotBefore = 0;
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? (() => new Date());
  const ownerNotifier = options.ownerNotifier ?? notifyOwner;
  const mentionHandle = options.mentionHandle ?? (() => "");
  const resolveMentionUserId = options.resolveMentionUserId ?? (async () => null);

  const sendCriticalFallback = async (input: AlertInput, metadata: DispatchMetadata, timestamp: Date, reason: string) => {
    if (getAlertSeverity(input.kind) !== "critical") return false;
    const lastFallback = fallbackDelivered.get(metadata.fingerprint);
    if (lastFallback && timestamp.getTime() - lastFallback < metadata.policy.dedupWindowMs) return false;
    const budgetKey = `fallback:${metadata.budgetKey}`;
    const recent = fallbackRecent.get(budgetKey) ?? [];
    fallbackRecent.set(budgetKey, recent);
    const minuteAgo = timestamp.getTime() - 60_000;
    while (recent[0] && recent[0] < minuteAgo) recent.shift();
    if (recent.length >= 1) return false;
    const safePath = sanitizeAlertPath(input.pathname);
    try {
      const accepted = await ownerNotifier({
        title: `Alerta crítica · ${EVENT_COPY[input.kind].title}`,
        content: `No se pudo enviar un aviso importante al canal de Discord. ${EVENT_COPY[input.kind].description} Sección: ${safePath === "/otra" ? "no identificada" : safePath}. Motivo: ${reason === "error de red" ? "problema de conexión" : "Discord no está disponible temporalmente"}.`,
      });
      if (!accepted) return false;
      fallbackDelivered.set(metadata.fingerprint, timestamp.getTime());
      recent.push(timestamp.getTime());
      return true;
    } catch {
      return false;
    }
  };

  return async (input: DiscordNotificationInput): Promise<boolean> => {
    const webhookUrl = options.webhookUrl();
    const timestamp = now();
    if (disabled || !isDiscordWebhookUrl(webhookUrl)) {
      return !isSiteUpdate(input) && await sendCriticalFallback(input, buildIssueEmbed(input, timestamp), timestamp, "webhook inválido o deshabilitado");
    }
    if (timestamp.getTime() < retryNotBefore) return false;
    const metadata = buildMetadata(input, timestamp);
    const lastDeliveredAt = delivered.get(metadata.fingerprint);
    if (lastDeliveredAt && timestamp.getTime() - lastDeliveredAt < metadata.policy.dedupWindowMs) return false;

    const recent = recentByBudget.get(metadata.budgetKey) ?? [];
    recentByBudget.set(metadata.budgetKey, recent);
    const minuteAgo = timestamp.getTime() - 60_000;
    while (recent[0] && recent[0] < minuteAgo) recent.shift();
    if (recent.length >= metadata.policy.maxPerMinute) return false;

    const userId = await resolveMentionUserId().catch(() => null);
    const payload = buildDiscordPayload(input, timestamp, { handle: mentionHandle(), userId });

    try {
      const response = await fetchImpl(`${webhookUrl}?wait=true`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8_000),
      });
      if (response.status === 404 || response.status === 401 || response.status === 403) disabled = true;
      if (response.status === 429) {
        const retryAfterSeconds = Number(response.headers.get("retry-after"));
        retryNotBefore = timestamp.getTime() + (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0 ? retryAfterSeconds * 1_000 : 1_000);
      }
      if (!response.ok) {
        return !isSiteUpdate(input) && await sendCriticalFallback(input, metadata, timestamp, response.status === 429 ? "límite temporal de Discord" : "Discord rechazó temporalmente el aviso");
      }
      delivered.set(metadata.fingerprint, timestamp.getTime());
      recent.push(timestamp.getTime());
      return true;
    } catch {
      return !isSiteUpdate(input) && await sendCriticalFallback(input, metadata, timestamp, "error de red");
    }
  };
}

const resolveOwnerMention = createHandleMentionResolver({
  handle: () => ENV.discordAlertMentionHandle,
  lookup: async handle => (await import("./db")).findDiscordAccountIdByHandle(handle),
});

const dispatchDiscordAlert = createDiscordAlertDispatcher({
  webhookUrl: () => ENV.discordAlertWebhookUrl,
  mentionHandle: () => ENV.discordAlertMentionHandle,
  resolveMentionUserId: resolveOwnerMention,
});

export const notifyDiscordAlert = (input: AlertInput) => dispatchDiscordAlert(input);
export const notifyDiscordSiteUpdate = (input: SiteUpdateAlertInput) => dispatchDiscordAlert(input);

export const verifyDiscordAlertWebhook = () => notifyDiscordAlert({
  source: "server",
  kind: "webhook_verification",
  pathname: "/",
});

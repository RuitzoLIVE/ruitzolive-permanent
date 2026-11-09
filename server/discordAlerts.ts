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
};

type SeverityPolicy = {
  label: "CRÍTICA" | "ALTA" | "MEDIA" | "INFORMATIVA";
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
  critical: { label: "CRÍTICA", priority: "Atención inmediata", dedupWindowMs: 2 * 60 * 1000, maxPerMinute: 3 },
  high: { label: "ALTA", priority: "Revisión prioritaria", dedupWindowMs: 5 * 60 * 1000, maxPerMinute: 4 },
  medium: { label: "MEDIA", priority: "Investigar si persiste", dedupWindowMs: 15 * 60 * 1000, maxPerMinute: 2 },
  info: { label: "INFORMATIVA", priority: "Solo para seguimiento", dedupWindowMs: 60 * 60 * 1000, maxPerMinute: 1 },
};

const UPDATE_POLICY: DeliveryPolicy = { dedupWindowMs: 24 * 60 * 60 * 1000, maxPerMinute: 3 };

const EMBED_COLORS = {
  critical: 0xed4245,
  high: 0xe74c3c,
  medium: 0xfee75c,
  info: 0x5865f2,
  news: 0x57f287,
  fix: 0x3498db,
} as const;

const EVENT_LABELS: Record<AlertKind, string> = {
  client_render_error: "La página no se mostró correctamente",
  client_runtime_error: "La página encontró un error",
  client_resource_error: "Contenido externo no disponible",
  client_trpc_error: "Una acción no pudo completarse",
  server_trpc_error: "Una acción del sitio no pudo completarse",
  server_runtime_error: "El sitio encontró un error",
  server_unhandled_rejection: "El sitio encontró un problema inesperado",
  server_startup_error: "El sitio no pudo iniciar",
  webhook_verification: "Comprobación de avisos",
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
  "/terminos-de-servicio",
  "/politica-de-Privacidad",
  "/politica-de-privacidad",
  "/404",
]);

type DiscordEmbed = {
  title: string;
  color: number;
  fields: Array<{ name: string; value: string; inline?: boolean }>;
  footer: { text: string };
  timestamp: string;
};

type DispatchMetadata = {
  embed: DiscordEmbed;
  fingerprint: string;
  budgetKey: string;
  policy: DeliveryPolicy;
};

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

function buildIssueEmbed(input: AlertInput, timestamp: Date): DispatchMetadata {
  const severity = getAlertSeverity(input.kind);
  const policy = SEVERITY_POLICIES[severity];
  const safePath = sanitizeAlertPath(input.pathname);
  return {
    embed: {
      title: `Problema · ${policy.label}`,
      color: EMBED_COLORS[severity],
      fields: [
        { name: "Dónde ocurrió", value: input.source === "client" ? "Sitio web" : "Servicio del sitio", inline: true },
        { name: "Evento", value: EVENT_LABELS[input.kind], inline: true },
        { name: "Prioridad", value: policy.priority, inline: true },
        { name: "Sección", value: safePath === "/otra" ? "Sección no identificada" : safePath, inline: true },
      ],
      footer: { text: "RuitzoLIVE · Datos sensibles y detalles de excepción omitidos" },
      timestamp: timestamp.toISOString(),
    },
    fingerprint: `issue:${input.source}:${input.kind}:${safePath}`,
    budgetKey: `issue:${severity}`,
    policy,
  };
}

function buildSiteUpdateEmbed(input: SiteUpdateAlertInput, timestamp: Date): DispatchMetadata {
  const isNews = input.category === "news";
  const categoryLabel = isNews ? "Novedad" : "Corrección";
  return {
    embed: {
      title: `${categoryLabel} · ${input.update.title}`,
      color: EMBED_COLORS[input.category],
      fields: [
        { name: "Área", value: input.update.area, inline: true },
        { name: "Resumen de actualización", value: input.update.summary.map(item => `• ${item}`).join("\n") },
        { name: "Entrega", value: "Automática y sanitizada", inline: true },
      ],
      footer: { text: "RuitzoLIVE · Sin datos de cuentas, secretos ni detalles internos" },
      timestamp: timestamp.toISOString(),
    },
    fingerprint: `update:${input.category}:${input.update.releaseKey}`,
    budgetKey: `update:${input.category}`,
    policy: UPDATE_POLICY,
  };
}

export function buildDiscordEmbed(input: DiscordNotificationInput, timestamp: Date): DiscordEmbed {
  return isSiteUpdate(input) ? buildSiteUpdateEmbed(input, timestamp).embed : buildIssueEmbed(input, timestamp).embed;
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
    try {
      const accepted = await ownerNotifier({
        title: `Alerta crítica · ${EVENT_LABELS[input.kind]}`,
        content: `No se pudo enviar un aviso importante al canal de Discord. Ocurrió en ${input.source === "client" ? "el sitio web" : "un servicio del sitio"}, en la sección ${sanitizeAlertPath(input.pathname) === "/otra" ? "no identificada" : sanitizeAlertPath(input.pathname)}. Se omitieron detalles privados. Motivo general: ${reason === "error de red" ? "problema de conexión" : "Discord no está disponible temporalmente"}.`,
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
    const metadata = isSiteUpdate(input) ? buildSiteUpdateEmbed(input, timestamp) : buildIssueEmbed(input, timestamp);
    const lastDeliveredAt = delivered.get(metadata.fingerprint);
    if (lastDeliveredAt && timestamp.getTime() - lastDeliveredAt < metadata.policy.dedupWindowMs) return false;

    const recent = recentByBudget.get(metadata.budgetKey) ?? [];
    recentByBudget.set(metadata.budgetKey, recent);
    const minuteAgo = timestamp.getTime() - 60_000;
    while (recent[0] && recent[0] < minuteAgo) recent.shift();
    if (recent.length >= metadata.policy.maxPerMinute) return false;

    try {
      const response = await fetchImpl(`${webhookUrl}?wait=true`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ embeds: [metadata.embed], allowed_mentions: { parse: [] } }),
        signal: AbortSignal.timeout(5_000),
      });
      if (response.status === 404 || response.status === 401 || response.status === 403) disabled = true;
      if (response.status === 429) {
        const retryAfterSeconds = Number(response.headers.get("retry-after"));
        retryNotBefore = timestamp.getTime() + (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0 ? retryAfterSeconds * 1_000 : 1_000);
      }
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) disabled = true;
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

const dispatchDiscordAlert = createDiscordAlertDispatcher({ webhookUrl: () => ENV.discordAlertWebhookUrl });

export const notifyDiscordAlert = (input: AlertInput) => dispatchDiscordAlert(input);
export const notifyDiscordSiteUpdate = (input: SiteUpdateAlertInput) => dispatchDiscordAlert(input);

export const verifyDiscordAlertWebhook = () => notifyDiscordAlert({
  source: "server",
  kind: "webhook_verification",
  pathname: "/",
});

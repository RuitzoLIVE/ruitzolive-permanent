import { ENV } from "./_core/env";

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

export type AlertKind = typeof ALERT_KINDS[number];
export type AlertSource = "client" | "server";
type AlertInput = { source: AlertSource; kind: AlertKind; pathname?: string };
type AlertDispatcherOptions = { webhookUrl: () => string; fetchImpl?: typeof fetch; now?: () => Date };

const DEDUP_WINDOW_MS = 10 * 60 * 1000;
const MAX_ALERTS_PER_MINUTE = 6;
const SAFE_PATHS = new Set(["/", "/cuenta", "/estado", "/login", "/redes", "/media", "/ruitzolistening", "/terminos-de-servicio", "/politica-de-Privacidad"]);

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

export function createDiscordAlertDispatcher(options: AlertDispatcherOptions) {
  const delivered = new Map<string, number>();
  const recent = new Array<number>();
  let disabled = false;
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? (() => new Date());

  return async (input: AlertInput): Promise<boolean> => {
    const webhookUrl = options.webhookUrl();
    if (disabled || !isDiscordWebhookUrl(webhookUrl)) return false;

    const timestamp = now();
    const safePath = sanitizeAlertPath(input.pathname);
    const fingerprint = `${input.source}:${input.kind}:${safePath}`;
    const lastDeliveredAt = delivered.get(fingerprint);
    if (lastDeliveredAt && timestamp.getTime() - lastDeliveredAt < DEDUP_WINDOW_MS) return false;

    const minuteAgo = timestamp.getTime() - 60_000;
    while (recent[0] && recent[0] < minuteAgo) recent.shift();
    if (recent.length >= MAX_ALERTS_PER_MINUTE) return false;

    const content = [
      "⚠️ **RuitzoLIVE · alerta técnica**",
      `Origen: ${input.source === "client" ? "navegador" : "servidor"}`,
      `Evento: ${input.kind}`,
      `Ruta: ${safePath}`,
      `Hora UTC: ${timestamp.toISOString()}`,
      "Datos sensibles y detalles de excepción: omitidos.",
    ].join("\n");

    try {
      const response = await fetchImpl(`${webhookUrl}?wait=true`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
        signal: AbortSignal.timeout(5_000),
      });
      if (response.status === 404 || response.status === 401 || response.status === 403) disabled = true;
      if (!response.ok) return false;
      delivered.set(fingerprint, timestamp.getTime());
      recent.push(timestamp.getTime());
      return true;
    } catch {
      return false;
    }
  };
}

const dispatchDiscordAlert = createDiscordAlertDispatcher({
  webhookUrl: () => ENV.discordAlertWebhookUrl,
});

export const notifyDiscordAlert = (input: AlertInput) => dispatchDiscordAlert(input);

export const verifyDiscordAlertWebhook = () => notifyDiscordAlert({
  source: "server",
  kind: "webhook_verification",
  pathname: "/",
});

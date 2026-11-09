import { ENV } from "./_core/env";

type ProviderStatus = "operational" | "degraded" | "unavailable" | "unknown";
export type ProviderHealth = {
  id: string;
  name: string;
  status: ProviderStatus;
  detail: string;
  checkedAt: string;
};

type ProviderDefinition = {
  id: string;
  name: string;
  url?: string;
  configured?: boolean;
  unavailableDetail?: string;
  /**
   * La URL base no es un endpoint de salud: cualquier respuesta HTTP inferior a
   * 500 demuestra que el servicio está en línea (p. ej. 404 en la raíz de una API).
   */
  reachabilityOnly?: boolean;
};

const CHECK_TIMEOUT_MS = 5_000;
const CACHE_TTL_MS = 30_000;
/** Edad mínima de un resultado antes de que una actualización manual vuelva a consultar al proveedor. */
export const PROVIDER_HEALTH_MANUAL_MIN_AGE_MS = 10_000;
const cache = new Map<string, { checkedAt: number; value: ProviderHealth }>();
const inflight = new Map<string, Promise<ProviderHealth>>();

function statusForResponse(status: number): ProviderStatus {
  if (status >= 200 && status < 400) return "operational";
  if (status === 401 || status === 403 || status === 404 || status === 429) return "degraded";
  return "unavailable";
}

function responseDetail(status: number) {
  if (status >= 200 && status < 400) return "Disponible en este momento.";
  if (status === 401 || status === 403) return "La conexión funciona, pero el servicio necesita autorización para operar.";
  if (status === 404) return "El servicio respondió, pero no encontró el recurso solicitado.";
  if (status === 429) return "Disponible, pero está recibiendo muchas solicitudes. Puede tardar en responder.";
  return "El servicio está presentando problemas en este momento.";
}

async function checkDefinition(definition: ProviderDefinition): Promise<ProviderHealth> {
  const checkedAt = new Date().toISOString();
  if (definition.configured === false || !definition.url) {
    return {
      id: definition.id,
      name: definition.name,
      status: "unavailable",
      detail: definition.unavailableDetail ?? "No está configurado en el servidor.",
      checkedAt,
    };
  }

  try {
    const response = await fetch(definition.url, {
      method: "GET",
      redirect: "manual",
      headers: { Accept: "application/json, text/html;q=0.9, */*;q=0.1", "User-Agent": "RuitzoLIVE-status/1.0" },
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
    });
    if (definition.reachabilityOnly && response.status < 500) {
      return { id: definition.id, name: definition.name, status: "operational", detail: "Disponible en este momento.", checkedAt };
    }
    return {
      id: definition.id,
      name: definition.name,
      status: statusForResponse(response.status),
      detail: responseDetail(response.status),
      checkedAt,
    };
  } catch (error) {
    const reason = error instanceof DOMException && error.name === "TimeoutError" ? "está tardando más de lo esperado" : "no respondió";
    return {
      id: definition.id,
      name: definition.name,
      status: "unavailable",
      detail: `El servicio ${reason}. Intentaremos comprobarlo de nuevo pronto.`,
      checkedAt,
    };
  }
}

function definitions(): ProviderDefinition[] {
  return [
    {
      id: "google",
      name: "Acceso con Google",
      configured: Boolean(ENV.googleOAuthClientId && ENV.googleOAuthClientSecret),
      url: "https://accounts.google.com/.well-known/openid-configuration",
      unavailableDetail: "Faltan los datos de acceso de Google.",
    },
    {
      id: "discord",
      name: "Acceso con Discord",
      configured: Boolean(ENV.discordOAuthClientId && ENV.discordOAuthClientSecret),
      url: "https://discord.com/api/v10/gateway",
      unavailableDetail: "Faltan los datos de acceso de Discord.",
    },
    {
      id: "twitch",
      name: "Acceso con Twitch",
      configured: Boolean(ENV.twitchOAuthClientId && ENV.twitchOAuthClientSecret),
      url: "https://id.twitch.tv/oauth2/.well-known/openid-configuration",
      unavailableDetail: "Faltan los datos de acceso de Twitch.",
    },
    {
      id: "spotify",
      name: "Spotify",
      configured: Boolean(ENV.spotifyClientId && ENV.spotifyClientSecret),
      url: "https://accounts.spotify.com",
      unavailableDetail: "Spotify no está disponible para mostrar las playlists.",
    },
    {
      id: "lastfm",
      name: "Last.fm",
      configured: Boolean(ENV.lastfmApiKey),
      url: ENV.lastfmApiKey
        ? `https://ws.audioscrobbler.com/2.0/?method=artist.search&artist=Ruitzo&api_key=${encodeURIComponent(ENV.lastfmApiKey)}&format=json&limit=1`
        : undefined,
      unavailableDetail: "La conexión musical no está configurada.",
    },
    {
      id: "blogger",
      name: "Blogger",
      url: "https://ruitzolive.blogspot.com/feeds/posts/default?alt=json&max-results=1",
    },
    {
      id: "youtube",
      name: "YouTube",
      url: "https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3D0cQVYRpCul0&format=json",
    },
    {
      id: "instagram",
      name: "Instagram",
      url: "https://www.instagram.com/ruitzolive/",
    },
    {
      id: "tiktok",
      name: "TikTok",
      url: "https://www.tiktok.com/@ruitzolive",
    },
    {
      id: "social-counters",
      name: "Contadores sociales",
      url: "https://livecounts.io",
    },
    {
      id: "discord-webhook",
      name: "Webhook de Discord",
      configured: Boolean(ENV.discordAlertWebhookUrl),
      url: ENV.discordAlertWebhookUrl || undefined,
      unavailableDetail: "Los avisos automáticos de Discord no están configurados.",
    },
    {
      id: "storage",
      name: "Almacenamiento multimedia",
      configured: Boolean(ENV.forgeApiUrl && ENV.forgeApiKey),
      url: ENV.forgeApiUrl || undefined,
      reachabilityOnly: true,
      unavailableDetail: "El servicio de archivos no está configurado.",
    },
  ];
}

export async function getProviderHealth(options: { maxAgeMs?: number } = {}): Promise<ProviderHealth[]> {
  // Nunca se consulta a un proveedor más de una vez cada 10 s, aunque muchas
  // personas pulsen "Actualizar" al mismo tiempo.
  const maxAgeMs = Math.min(CACHE_TTL_MS, Math.max(PROVIDER_HEALTH_MANUAL_MIN_AGE_MS, options.maxAgeMs ?? CACHE_TTL_MS));
  const now = Date.now();
  return Promise.all(definitions().map(definition => {
    const cached = cache.get(definition.id);
    if (cached && now - cached.checkedAt < maxAgeMs) return cached.value;
    const pending = inflight.get(definition.id);
    if (pending) return pending;
    const request = checkDefinition(definition)
      .then(value => {
        cache.set(definition.id, { checkedAt: Date.now(), value });
        return value;
      })
      .finally(() => inflight.delete(definition.id));
    inflight.set(definition.id, request);
    return request;
  }));
}

export function clearProviderHealthCache() {
  cache.clear();
  inflight.clear();
}

import type { GifItem, GifProvider, GifSearch } from "@/components/GifPicker";

const GIPHY_API_KEY = import.meta.env.VITE_GIPHY_API_KEY as string | undefined;
const KLIPY_API_KEY = import.meta.env.VITE_KLIPY_API_KEY as string | undefined;
const SEARCH_LIMIT = 24;

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function mediaUrl(value: unknown) {
  return typeof value === "object" && value !== null && "url" in value ? asString((value as { url?: unknown }).url) : asString(value);
}

function allowedUrl(value: unknown, hosts: string[]) {
  const candidate = asString(value);
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" && hosts.some(host => url.hostname === host || url.hostname.endsWith(`.${host}`)) ? url.toString() : "";
  } catch {
    return "";
  }
}

function requireKey(key: string | undefined, provider: string) {
  if (!key) throw new Error(`La clave de ${provider} no está configurada.`);
  return key;
}

async function readJson(response: Response) {
  if (!response.ok) throw new Error(`El proveedor respondió con HTTP ${response.status}.`);
  return response.json() as Promise<Record<string, unknown>>;
}

async function searchGiphy(query: string): Promise<GifItem[]> {
  const url = new URL("https://api.giphy.com/v1/gifs/search");
  url.searchParams.set("api_key", requireKey(GIPHY_API_KEY, "GIPHY"));
  url.searchParams.set("q", query || "trending");
  url.searchParams.set("limit", String(SEARCH_LIMIT));
  url.searchParams.set("rating", "pg-13");
  url.searchParams.set("lang", "es");
  const payload = await readJson(await fetch(url, { headers: { Accept: "application/json" } }));
  const data = Array.isArray(payload.data) ? payload.data : [];
  return data.flatMap((item: any) => {
    const previewUrl = allowedUrl(item?.images?.fixed_width_small?.url ?? item?.images?.preview_gif?.url, ["giphy.com"]);
    const mediaUrl = allowedUrl(item?.images?.fixed_width?.url ?? item?.images?.original?.url, ["giphy.com"]);
    const id = asString(item?.id);
    if (!id || !previewUrl || !mediaUrl) return [];
    return [{ id, provider: "giphy" as const, title: asString(item?.title) || "GIF de GIPHY", previewUrl, mediaUrl, attributionUrl: `https://giphy.com/gifs/${encodeURIComponent(id)}` }];
  });
}

export function mapKlipyResults(payload: unknown): GifItem[] {
  const data = Array.isArray((payload as any)?.data?.data) ? (payload as any).data.data : [];
  return data.flatMap((item: any) => {
    const previewUrl = allowedUrl(mediaUrl(item?.file?.sm?.webp) || mediaUrl(item?.file?.sm?.gif) || mediaUrl(item?.file?.xs?.webp), ["klipy.com"]);
    const fullMediaUrl = allowedUrl(mediaUrl(item?.file?.md?.webp) || mediaUrl(item?.file?.md?.gif) || mediaUrl(item?.file?.sm?.webp), ["klipy.com"]);
    const id = asString(item?.slug) || (item?.id !== undefined ? String(item.id) : "");
    if (!id || !previewUrl || !fullMediaUrl) return [];
    return [{ id, provider: "klipy" as const, title: asString(item?.title) || "GIF de KLIPY", previewUrl, mediaUrl: fullMediaUrl, attributionUrl: `https://klipy.com/gifs/${encodeURIComponent(asString(item?.slug) || id)}` }];
  });
}

async function searchKlipy(query: string): Promise<GifItem[]> {
  const key = requireKey(KLIPY_API_KEY, "KLIPY");
  const url = new URL(`https://api.klipy.com/api/v1/${encodeURIComponent(key)}/gifs/search`);
  url.searchParams.set("page", "1");
  url.searchParams.set("per_page", String(SEARCH_LIMIT));
  url.searchParams.set("q", query || "trending");
  url.searchParams.set("customer_id", "ruitzolive-community");
  const payload = await readJson(await fetch(url, { headers: { Accept: "application/json" } }));
  if (payload.result !== true) throw new Error("KLIPY no devolvió resultados válidos.");
  return mapKlipyResults(payload);
}

export const searchGifs: GifSearch = (provider: GifProvider, query: string) => provider === "giphy" ? searchGiphy(query) : searchKlipy(query);

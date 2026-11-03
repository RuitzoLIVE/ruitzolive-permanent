import { ENV } from "./_core/env";
import * as db from "./db";
import { getSpotifyAccessToken } from "./spotifyOAuth";

export const SPOTIFY_PROFILE_ID = "dlf3vrcxkqrlue59wqhw3hp4e";
const SPOTIFY_PLAYLISTS_URL = `https://api.spotify.com/v1/users/${SPOTIFY_PROFILE_ID}/playlists`;

type SpotifyPlaylistItem = {
  id?: string;
  name?: string;
  description?: string | null;
  collaborative?: boolean;
  public?: boolean | null;
  tracks?: { total?: number };
  images?: Array<{ url?: string }>;
  external_urls?: { spotify?: string };
};
type SpotifyPlaylistsResponse = { items?: SpotifyPlaylistItem[]; total?: number; limit?: number; offset?: number; next?: string | null };

export type SpotifyPlaylist = {
  id: string;
  name: string;
  description: string;
  collaborative: boolean;
  public: boolean;
  trackCount: number;
  imageUrl: string | null;
  url: string;
};

export type SpotifyPlaylistResult =
  | { available: true; authorized: boolean; source: "live" | "cache"; profileId: string; playlists: SpotifyPlaylist[]; fetchedAt: string; offset: number; limit: number; total: number; hasNext: boolean; hasPrevious: boolean }
  | { available: false; authorized: boolean; profileId: string; playlists: []; reason: string; diagnostic?: { httpStatus: number | null; code: string | null } };

export function buildSpotifyPlaylistsUrl(input: { offset: number; limit: number }) {
  const limit = Math.min(50, Math.max(1, Math.floor(input.limit)));
  const offset = Math.max(0, Math.floor(input.offset));
  return `${SPOTIFY_PLAYLISTS_URL}?limit=${limit}&offset=${offset}`;
}

export function normalizeSpotifyPlaylist(item: SpotifyPlaylistItem): SpotifyPlaylist | null {
  if (!item.id || !item.name || item.public !== true || item.collaborative === true) return null;
  const url = item.external_urls?.spotify ?? `https://open.spotify.com/playlist/${item.id}`;
  if (!url.startsWith("https://open.spotify.com/playlist/")) return null;
  return {
    id: item.id,
    name: item.name.slice(0, 160),
    description: (item.description ?? "").slice(0, 320),
    collaborative: false,
    public: true,
    trackCount: Number.isFinite(item.tracks?.total) ? Math.max(0, Number(item.tracks?.total)) : 0,
    imageUrl: item.images?.[0]?.url?.startsWith("https://") ? item.images[0].url : null,
    url,
  };
}

async function getCachedPublicResult(input: { offset: number; limit: number }, authorized: boolean): Promise<SpotifyPlaylistResult | null> {
  try {
    const limit = Math.min(50, Math.max(1, Math.floor(input.limit)));
    const offset = Math.max(0, Math.floor(input.offset));
    const cached = await db.getSpotifyPublicPlaylistCache(SPOTIFY_PROFILE_ID, offset, limit);
    if (!cached) return null;
    const playlists = JSON.parse(cached.playlistsJson) as SpotifyPlaylist[];
    if (!Array.isArray(playlists) || !playlists.every(playlist => playlist.public === true && playlist.collaborative === false)) return null;
    return { available: true, authorized, source: "cache", profileId: SPOTIFY_PROFILE_ID, playlists, fetchedAt: cached.fetchedAt.toISOString(), offset, limit, total: cached.total, hasNext: offset + limit < cached.total, hasPrevious: offset > 0 };
  } catch {
    return null;
  }
}

export async function getSpotifyPlaylists(input: { offset: number; limit: number }): Promise<SpotifyPlaylistResult> {
  if (!ENV.spotifyClientId || !ENV.spotifyClientSecret) return (await getCachedPublicResult(input, false)) ?? { available: false, authorized: false, profileId: SPOTIFY_PROFILE_ID, playlists: [], reason: "El catálogo público de Spotify no está configurado en el servidor." };
  let accessToken: string | null = null;
  try { accessToken = await getSpotifyAccessToken(); } catch { accessToken = null; }
  if (!accessToken) return (await getCachedPublicResult(input, false)) ?? { available: false, authorized: false, profileId: SPOTIFY_PROFILE_ID, playlists: [], reason: "No se pudo actualizar el catálogo público de Spotify en este momento." };

  try {
    const limit = Math.min(50, Math.max(1, Math.floor(input.limit)));
    const offset = Math.max(0, Math.floor(input.offset));
    const publicCatalog: SpotifyPlaylist[] = [];
    let sourceOffset = 0;
    let lastError: { httpStatus: number; code: string | null; message: string } | null = null;
    for (let requestCount = 0; requestCount < 100; requestCount += 1) {
      const response = await fetch(buildSpotifyPlaylistsUrl({ offset: sourceOffset, limit: 50 }), {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
        signal: AbortSignal.timeout(10_000),
      });
      const payload = await response.json().catch(() => ({})) as SpotifyPlaylistsResponse & { error?: { status?: number; message?: string } };
      if (!response.ok) {
        lastError = { httpStatus: response.status, code: payload.error?.status ? String(payload.error.status) : null, message: payload.error?.message ?? "Spotify no pudo entregar el catálogo público." };
        break;
      }
      publicCatalog.push(...(payload.items ?? []).map(normalizeSpotifyPlaylist).filter((playlist): playlist is SpotifyPlaylist => Boolean(playlist)));
      if (!payload.next || !(payload.items ?? []).length) break;
      sourceOffset += 50;
    }
    if (lastError) {
      return (await getCachedPublicResult(input, true)) ?? {
        available: false,
        authorized: true,
        profileId: SPOTIFY_PROFILE_ID,
        playlists: [],
        reason: "Spotify no pudo actualizar el catálogo público en este momento.",
        diagnostic: { httpStatus: lastError.httpStatus, code: lastError.code },
      };
    }
    const playlists = publicCatalog.slice(offset, offset + limit);
    const total = publicCatalog.length;
    const fetchedAt = new Date();
    await db.saveSpotifyPublicPlaylistCache({ profileId: SPOTIFY_PROFILE_ID, offset, pageLimit: limit, total, playlistsJson: JSON.stringify(playlists), fetchedAt }).catch(() => false);
    return { available: true, authorized: true, source: "live", profileId: SPOTIFY_PROFILE_ID, playlists, fetchedAt: fetchedAt.toISOString(), offset, limit, total, hasNext: offset + limit < total, hasPrevious: offset > 0 };
  } catch {
    return (await getCachedPublicResult(input, true)) ?? { available: false, authorized: true, profileId: SPOTIFY_PROFILE_ID, playlists: [], reason: "No se pudo actualizar el catálogo público de Spotify en este momento." };
  }
}

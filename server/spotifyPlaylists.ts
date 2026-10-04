import { ENV } from "./_core/env";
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
  | { available: true; authorized: true; profileId: string; playlists: SpotifyPlaylist[]; fetchedAt: string; offset: number; limit: number; total: number; hasNext: boolean; hasPrevious: boolean }
  | { available: false; authorized: boolean; profileId: string; playlists: []; reason: string; diagnostic?: { httpStatus: number | null; code: string | null } };

export function buildSpotifyPlaylistsUrl(input: { offset: number; limit: number }) {
  const limit = Math.min(50, Math.max(1, Math.floor(input.limit)));
  const offset = Math.max(0, Math.floor(input.offset));
  return `${SPOTIFY_PLAYLISTS_URL}?limit=${limit}&offset=${offset}`;
}

export function normalizeSpotifyPlaylist(item: SpotifyPlaylistItem): SpotifyPlaylist | null {
  if (!item.id || !item.name || item.public === false) return null;
  const url = item.external_urls?.spotify ?? `https://open.spotify.com/playlist/${item.id}`;
  if (!url.startsWith("https://open.spotify.com/playlist/")) return null;
  return {
    id: item.id,
    name: item.name.slice(0, 160),
    description: (item.description ?? "").slice(0, 320),
    collaborative: item.collaborative === true,
    public: item.public ?? true,
    trackCount: Number.isFinite(item.tracks?.total) ? Math.max(0, Number(item.tracks?.total)) : 0,
    imageUrl: item.images?.[0]?.url?.startsWith("https://") ? item.images[0].url : null,
    url,
  };
}

export async function getSpotifyPlaylists(input: { offset: number; limit: number }): Promise<SpotifyPlaylistResult> {
  if (!ENV.spotifyClientId || !ENV.spotifyClientSecret) {
    return { available: false, authorized: false, profileId: SPOTIFY_PROFILE_ID, playlists: [], reason: "Spotify OAuth todavía no está configurado en el servidor." };
  }
  const accessToken = await getSpotifyAccessToken();
  if (!accessToken) {
    return { available: false, authorized: false, profileId: SPOTIFY_PROFILE_ID, playlists: [], reason: "Spotify necesita una autorización del propietario para leer este catálogo." };
  }

  try {
    const limit = Math.min(50, Math.max(1, Math.floor(input.limit)));
    const offset = Math.max(0, Math.floor(input.offset));
    const response = await fetch(buildSpotifyPlaylistsUrl(input), {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
    const payload = await response.json().catch(() => ({})) as SpotifyPlaylistsResponse & { error?: { status?: number; message?: string } };
    if (!response.ok) {
      return {
        available: false,
        authorized: true,
        profileId: SPOTIFY_PROFILE_ID,
        playlists: [],
        reason: payload.error?.message ?? "Spotify no pudo entregar el catálogo público.",
        diagnostic: { httpStatus: response.status, code: payload.error?.status ? String(payload.error.status) : null },
      };
    }
    const playlists = (payload.items ?? []).map(normalizeSpotifyPlaylist).filter((playlist): playlist is SpotifyPlaylist => Boolean(playlist));
    const total = Math.max(0, Number(payload.total ?? playlists.length));
    return { available: true, authorized: true, profileId: SPOTIFY_PROFILE_ID, playlists, fetchedAt: new Date().toISOString(), offset, limit, total, hasNext: offset + limit < total, hasPrevious: offset > 0 };
  } catch {
    return { available: false, authorized: true, profileId: SPOTIFY_PROFILE_ID, playlists: [], reason: "Spotify está autorizado, pero no pudo entregar el catálogo en este momento." };
  }
}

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
type SpotifyPlaylistsResponse = { items?: SpotifyPlaylistItem[] };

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
  | { available: true; profileId: string; playlists: SpotifyPlaylist[]; fetchedAt: string }
  | { available: false; profileId: string; playlists: []; reason: string; diagnostic?: { httpStatus: number | null; code: string | null } };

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

export async function getSpotifyPlaylists(): Promise<SpotifyPlaylistResult> {
  if (!ENV.spotifyClientId || !ENV.spotifyClientSecret) {
    return { available: false, profileId: SPOTIFY_PROFILE_ID, playlists: [], reason: "Spotify OAuth todavía no está configurado en el servidor." };
  }
  const accessToken = await getSpotifyAccessToken();
  if (!accessToken) {
    return { available: false, profileId: SPOTIFY_PROFILE_ID, playlists: [], reason: "Spotify necesita una autorización del propietario para leer este catálogo." };
  }

  try {
    const response = await fetch(`${SPOTIFY_PLAYLISTS_URL}?limit=50`, {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
    const payload = await response.json().catch(() => ({})) as SpotifyPlaylistsResponse & { error?: { status?: number; message?: string } };
    if (!response.ok) {
      return {
        available: false,
        profileId: SPOTIFY_PROFILE_ID,
        playlists: [],
        reason: payload.error?.message ?? "Spotify no pudo entregar el catálogo público.",
        diagnostic: { httpStatus: response.status, code: payload.error?.status ? String(payload.error.status) : null },
      };
    }
    const playlists = (payload.items ?? []).map(normalizeSpotifyPlaylist).filter((playlist): playlist is SpotifyPlaylist => Boolean(playlist));
    return { available: true, profileId: SPOTIFY_PROFILE_ID, playlists, fetchedAt: new Date().toISOString() };
  } catch {
    return { available: false, profileId: SPOTIFY_PROFILE_ID, playlists: [], reason: "No se pudo consultar Spotify en este momento." };
  }
}

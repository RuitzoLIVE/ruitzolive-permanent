import { Router } from "express";
import { getSpotifyAccessToken, invalidateSpotifyAccessToken } from "./spotifyOAuth";

export type NowPlayingTrack = {
  title: string;
  artist: string;
  album?: string;
  artworkUrl?: string;
  trackUrl?: string;
  artistUrl?: string;
};

export type RecentTrack = NowPlayingTrack & {
  playedAt?: string;
  isNowPlaying?: boolean;
};

export type NowPlayingResult =
  | { status: "playing"; track: NowPlayingTrack; recentTracks: RecentTrack[]; checkedAt: string; source?: "spotify" | "lastfm" }
  | { status: "idle"; recentTracks: RecentTrack[]; checkedAt: string; source?: "spotify" | "lastfm" };

type LastFmRecord = Record<string, unknown>;

export class LastFmNowPlayingError extends Error {
  constructor(message: string, public readonly kind: "configuration" | "upstream") {
    super(message);
    this.name = "LastFmNowPlayingError";
  }
}

const MAX_TEXT = 180;
const RECENT_LIMIT = 5;
const SPOTIFY_CURRENT_URL = "https://api.spotify.com/v1/me/player/currently-playing";
const SPOTIFY_RECENT_URL = "https://api.spotify.com/v1/me/player/recently-played?limit=15";

function asRecord(value: unknown): LastFmRecord | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as LastFmRecord)
    : undefined;
}

function text(value: unknown): string | undefined {
  if (typeof value === "string") return value.trim().slice(0, MAX_TEXT) || undefined;
  const record = asRecord(value);
  const nested = record?.["#text"];
  return typeof nested === "string" ? nested.trim().slice(0, MAX_TEXT) || undefined : undefined;
}

function safeHttpsUrl(value: unknown): string | undefined {
  const candidate = text(value);
  if (!candidate) return undefined;
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" ? url.toString().slice(0, 500) : undefined;
  } catch {
    return undefined;
  }
}

function artworkUrl(images: unknown): string | undefined {
  if (!Array.isArray(images)) return undefined;
  return images
    .map(image => asRecord(image)?.["#text"] ?? image)
    .map(safeHttpsUrl)
    .filter((url): url is string => Boolean(url))
    .at(-1);
}

function recentTrackRecords(payload: LastFmRecord): LastFmRecord[] {
  const recent = asRecord(payload.recenttracks);
  const tracks = recent?.track;
  const list = Array.isArray(tracks) ? tracks : tracks ? [tracks] : [];
  return list.map(asRecord).filter((track): track is LastFmRecord => Boolean(track));
}

function playedAt(track: LastFmRecord): string | undefined {
  const date = asRecord(track.date);
  const uts = text(date?.uts);
  if (!uts || !/^\d{1,12}$/.test(uts)) return undefined;
  const timestamp = Number(uts) * 1000;
  if (!Number.isSafeInteger(timestamp) || timestamp <= 0) return undefined;
  return new Date(timestamp).toISOString();
}

function normaliseTrack(track: LastFmRecord): RecentTrack | undefined {
  const title = text(track.name);
  const artistRecord = asRecord(track.artist);
  const artist = text(track.artist);
  if (!title || !artist) return undefined;

  const album = text(track.album);
  const isNowPlaying = asRecord(track["@attr"])?.nowplaying === "true";
  const cover = artworkUrl(track.image);
  const trackUrl = safeHttpsUrl(track.url);
  const artistUrl = safeHttpsUrl(artistRecord?.url);

  return {
    title,
    artist,
    ...(album ? { album } : {}),
    ...(cover ? { artworkUrl: cover } : {}),
    ...(trackUrl ? { trackUrl } : {}),
    ...(artistUrl ? { artistUrl } : {}),
    ...(playedAt(track) ? { playedAt: playedAt(track) } : {}),
    ...(isNowPlaying ? { isNowPlaying: true } : {}),
  };
}

function trackIdentity(track: RecentTrack): string {
  return [track.title, track.artist, track.album ?? ""]
    .map(value => value.trim().toLocaleLowerCase())
    .join("\u001f");
}

function withoutPlaybackFlags(track: RecentTrack): RecentTrack {
  const { isNowPlaying: _isNowPlaying, ...safeTrack } = track;
  return safeTrack;
}

export function normaliseNowPlayingPayload(payload: LastFmRecord): NowPlayingResult {
  const normalisedTracks = recentTrackRecords(payload)
    .map(normaliseTrack)
    .filter((track): track is RecentTrack => Boolean(track));
  const current = normalisedTracks.find(track => track.isNowPlaying);
  const currentKey = current ? trackIdentity(current) : undefined;
  const seen = new Set<string>();
  const recentTracks = normalisedTracks
    .filter(track => !track.isNowPlaying && (!currentKey || trackIdentity(track) !== currentKey))
    .filter(track => {
      const key = trackIdentity(track);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, RECENT_LIMIT)
    .map(withoutPlaybackFlags);
  const checkedAt = new Date().toISOString();

  if (!current) return { status: "idle", recentTracks, checkedAt };

  const { isNowPlaying: _isNowPlaying, playedAt: _playedAt, ...track } = current;
  return { status: "playing", track, recentTracks, checkedAt };
}

type SpotifyRecord = Record<string, unknown>;

function spotifyText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, MAX_TEXT) : undefined;
}

function spotifyUrl(value: unknown): string | undefined {
  const candidate = spotifyText(value);
  if (!candidate) return undefined;
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" && url.hostname === "open.spotify.com" ? url.toString().slice(0, 500) : undefined;
  } catch { return undefined; }
}

function spotifyArtist(track: SpotifyRecord): string | undefined {
  if (!Array.isArray(track.artists)) return undefined;
  return track.artists.map(item => spotifyText(asRecord(item)?.name)).filter(Boolean).join(", ") || undefined;
}

function normaliseSpotifyTrack(track: unknown, playedAt?: unknown): RecentTrack | undefined {
  const record = asRecord(track);
  if (!record) return undefined;
  const title = spotifyText(record.name);
  const artist = spotifyArtist(record);
  if (!title || !artist) return undefined;
  const album = asRecord(record.album);
  const image = Array.isArray(album?.images) ? album.images.map(item => spotifyUrl(asRecord(item)?.url)).find(Boolean) : undefined;
  const trackUrl = spotifyUrl(asRecord(record.external_urls)?.spotify);
  const artistRecord = Array.isArray(record.artists) ? asRecord(record.artists[0]) : undefined;
  const artistUrl = spotifyUrl(asRecord(artistRecord?.external_urls)?.spotify);
  const played = spotifyText(playedAt);
  const albumName = spotifyText(album?.name);
  return { title, artist, ...(albumName ? { album: albumName } : {}), ...(image ? { artworkUrl: image } : {}), ...(trackUrl ? { trackUrl } : {}), ...(artistUrl ? { artistUrl } : {}), ...(played ? { playedAt: played } : {}) };
}

export function normaliseSpotifyPayload(currentPayload: unknown, recentPayload: unknown): NowPlayingResult {
  const currentRecord = asRecord(currentPayload);
  const currentTrack = normaliseSpotifyTrack(currentRecord?.item);
  const recentRecord = asRecord(recentPayload);
  const recentItems = Array.isArray(recentRecord?.items) ? recentRecord.items : [];
  const currentKey = currentTrack ? trackIdentity(currentTrack) : undefined;
  const seen = new Set<string>();
  const recentTracks = recentItems.map(item => {
    const record = asRecord(item);
    return normaliseSpotifyTrack(record?.track, record?.played_at);
  }).filter((track): track is RecentTrack => Boolean(track))
    .filter(track => !currentKey || trackIdentity(track) !== currentKey)
    .filter(track => { const key = trackIdentity(track); if (seen.has(key)) return false; seen.add(key); return true; })
    .slice(0, RECENT_LIMIT);
  const checkedAt = new Date().toISOString();
  return currentTrack ? { status: "playing", track: currentTrack, recentTracks, checkedAt, source: "spotify" } : { status: "idle", recentTracks, checkedAt, source: "spotify" };
}

async function getSpotifyNowPlaying(): Promise<NowPlayingResult | null> {
  const accessToken = await getSpotifyAccessToken();
  if (!accessToken) return null;
  const headers = { Authorization: `Bearer ${accessToken}`, Accept: "application/json" };
  const currentResponse = await fetch(SPOTIFY_CURRENT_URL, { headers, signal: AbortSignal.timeout(8_000) });
  if (currentResponse.status === 401) { await invalidateSpotifyAccessToken(); return null; }
  if (!currentResponse.ok && currentResponse.status !== 204) throw new Error(`Spotify currently-playing failed: ${currentResponse.status}`);
  const currentPayload = currentResponse.status === 204 ? null : await currentResponse.json().catch(() => null);
  const recentResponse = await fetch(SPOTIFY_RECENT_URL, { headers, signal: AbortSignal.timeout(8_000) });
  if (recentResponse.status === 401) { await invalidateSpotifyAccessToken(); return null; }
  if (!recentResponse.ok) throw new Error(`Spotify recently-played failed: ${recentResponse.status}`);
  return normaliseSpotifyPayload(currentPayload, await recentResponse.json().catch(() => ({})));
}

export async function getCombinedNowPlaying(): Promise<NowPlayingResult> {
  let lastFmError: unknown;
  try {
    // Last.fm es la fuente principal de esta página; Spotify queda como
    // alternativa server-side cuando Last.fm no puede entregar la señal.
    return { ...(await getNowPlaying()), source: "lastfm" };
  } catch (error) {
    lastFmError = error;
  }

  try {
    const spotify = await getSpotifyNowPlaying();
    if (spotify) return spotify;
  } catch {
    // Si ambas fuentes fallan, se conserva el error público y seguro de Last.fm.
  }

  if (lastFmError) throw lastFmError;
  throw new LastFmNowPlayingError("La señal musical no está disponible.", "upstream");
}

export async function getNowPlaying(options: { apiKey?: string; username?: string } = {}): Promise<NowPlayingResult> {
  const apiKey = options.apiKey ?? process.env.LASTFM_API_KEY;
  const username = options.username ?? process.env.LASTFM_USERNAME ?? "Ruitzo";
  if (!apiKey) throw new LastFmNowPlayingError("La señal de Last.fm no está configurada.", "configuration");

  const url = new URL("https://ws.audioscrobbler.com/2.0/");
  url.searchParams.set("method", "user.getrecenttracks");
  url.searchParams.set("user", username);
  // Solicitamos margen adicional: la pista activa y posibles repeticiones se eliminan antes de limitar el historial.
  url.searchParams.set("limit", String(RECENT_LIMIT + 5));
  url.searchParams.set("format", "json");
  url.searchParams.set("api_key", apiKey);

  let response: Response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(8_000) });
  } catch {
    throw new LastFmNowPlayingError("La fuente musical no respondió.", "upstream");
  }

  let payload: LastFmRecord;
  try {
    payload = (await response.json()) as LastFmRecord;
  } catch {
    throw new LastFmNowPlayingError("La fuente musical devolvió una respuesta no válida.", "upstream");
  }

  const errorCode = typeof payload.error === "number" ? payload.error : undefined;
  if (!response.ok || errorCode !== undefined) {
    throw new LastFmNowPlayingError("No se pudo consultar la señal musical.", errorCode === 10 || errorCode === 26 ? "configuration" : "upstream");
  }

  return normaliseNowPlayingPayload(payload);
}

export const nowPlayingRouter = Router();

nowPlayingRouter.get("/", async (_request, response) => {
  try {
    response.setHeader("Cache-Control", "no-store");
    response.json(await getCombinedNowPlaying());
  } catch (error) {
    const status = error instanceof LastFmNowPlayingError && error.kind === "configuration" ? 503 : 502;
    response.status(status).json({ status: "error", message: "La señal musical no está disponible." });
  }
});

import { getSpotifyAccessToken, invalidateSpotifyAccessToken } from "./spotifyOAuth";

export type ListeningPeriod = "7day" | "1month" | "12month";

type SpotifyItem = Record<string, unknown>;

type SpotifyStatsResult = {
  available: true;
  source: "spotify";
  period: ListeningPeriod;
  playcount: null;
  metricLabel: "afinidad Spotify";
  artists: Array<{ name: string; playcount: number; url: string }>;
  albums: Array<{ name: string; artist: string; playcount: number; url: string; artworkUrl?: string }>;
  tracks: Array<{ name: string; artist: string; playcount: number; url: string }>;
};

const PERIOD_TO_TIME_RANGE: Record<ListeningPeriod, string> = {
  "7day": "short_term",
  "1month": "medium_term",
  "12month": "long_term",
};

function record(value: unknown): SpotifyItem | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as SpotifyItem
    : undefined;
}

function text(value: unknown, maxLength = 180): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, maxLength) : undefined;
}

function spotifyUrl(value: unknown): string | undefined {
  const candidate = text(value, 500);
  if (!candidate) return undefined;
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" && url.hostname === "open.spotify.com" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function artworkUrl(value: unknown): string | undefined {
  const candidate = text(value, 500);
  if (!candidate) return undefined;
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" && (url.hostname === "i.scdn.co" || url.hostname.endsWith(".spotifycdn.com"))
      ? url.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

function popularity(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

async function fetchTop(path: string, accessToken: string) {
  const response = await fetch(`https://api.spotify.com/v1/me/top/${path}`, {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
    signal: AbortSignal.timeout(8_000),
  });
  if (response.status === 401) await invalidateSpotifyAccessToken();
  if (!response.ok) throw new Error(`Spotify top ${path} failed: ${response.status}`);
  const payload = await response.json().catch(() => ({}));
  return Array.isArray(record(payload)?.items) ? record(payload)!.items as unknown[] : [];
}

export async function getSpotifyListeningStats(period: ListeningPeriod): Promise<SpotifyStatsResult | null> {
  const accessToken = await getSpotifyAccessToken();
  if (!accessToken) return null;
  const timeRange = PERIOD_TO_TIME_RANGE[period];
  const [artistItems, trackItems] = await Promise.all([
    fetchTop(`artists?time_range=${timeRange}&limit=8`, accessToken),
    fetchTop(`tracks?time_range=${timeRange}&limit=8`, accessToken),
  ]);

  const artists = artistItems.map(item => {
    const value = record(item);
    const name = text(value?.name);
    const url = spotifyUrl(record(value?.external_urls)?.spotify);
    return name && url ? { name, playcount: popularity(value?.popularity), url } : null;
  }).filter((item): item is SpotifyStatsResult["artists"][number] => Boolean(item));

  const tracks = trackItems.map(item => {
    const value = record(item);
    const name = text(value?.name);
    const artist = Array.isArray(value?.artists) ? text(record(value.artists[0])?.name) : undefined;
    const url = spotifyUrl(record(value?.external_urls)?.spotify);
    return name && artist && url ? { name, artist, playcount: popularity(value?.popularity), url } : null;
  }).filter((item): item is SpotifyStatsResult["tracks"][number] => Boolean(item));

  const albumCounts = new Map<string, { name: string; artist: string; count: number; url: string; artworkUrl?: string }>();
  for (const item of trackItems) {
    const track = record(item);
    const album = record(track?.album);
    const name = text(album?.name);
    const artist = Array.isArray(track?.artists) ? text(record(track.artists[0])?.name) : undefined;
    const url = spotifyUrl(record(album?.external_urls)?.spotify);
    const images = Array.isArray(album?.images) ? album.images : [];
    const cover = artworkUrl(record(images[0])?.url);
    if (!name || !artist || !url) continue;
    const key = `${artist}\u001f${name}`;
    const current = albumCounts.get(key);
    albumCounts.set(key, current
      ? { ...current, count: current.count + 1, artworkUrl: current.artworkUrl ?? cover }
      : { name, artist, count: 1, url, artworkUrl: cover });
  }
  const albums = Array.from(albumCounts.values())
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 8)
    .map(({ name, artist, count, url, artworkUrl }) => ({ name, artist, playcount: count, url, artworkUrl }));

  return {
    available: true,
    source: "spotify",
    period,
    playcount: null,
    metricLabel: "afinidad Spotify",
    artists,
    albums,
    tracks,
  };
}

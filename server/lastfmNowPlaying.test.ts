import { describe, expect, it, vi } from "vitest";
vi.mock("./spotifyOAuth", () => ({
  getSpotifyAccessToken: vi.fn().mockResolvedValue("spotify-test-access"),
  invalidateSpotifyAccessToken: vi.fn(),
}));
import { getCombinedNowPlaying, getNowPlaying, normaliseNowPlayingPayload, normaliseSpotifyPayload } from "./lastfmNowPlaying";

describe("Last.fm Now Playing", () => {
  it("normaliza una pista activa y conserva solo enlaces HTTPS", () => {
    const result = normaliseNowPlayingPayload({
      recenttracks: {
        track: [{
          name: "Signal",
          artist: { "#text": "Ruitzo", url: "https://www.last.fm/music/Ruitzo" },
          album: { "#text": "Night Drive" },
          image: [{ "#text": "https://images.example/cover.jpg" }, { "#text": "http://unsafe.example/cover.jpg" }],
          url: "https://www.last.fm/music/Ruitzo/_/Signal",
          "@attr": { nowplaying: "true" },
        }],
      },
    });

    expect(result.status).toBe("playing");
    if (result.status === "playing") {
      expect(result.track.title).toBe("Signal");
      expect(result.track.artworkUrl).toBe("https://images.example/cover.jpg");
      expect(result.track.trackUrl).toBe("https://www.last.fm/music/Ruitzo/_/Signal");
    }
  });

  it("devuelve idle cuando no hay una pista marcada como activa", () => {
    expect(normaliseNowPlayingPayload({ recenttracks: { track: [{ name: "Old song", artist: "Artist" }] } }).status).toBe("idle");
  });

  it("excluye la pista activa y deduplica reproducciones terminadas", () => {
    const result = normaliseNowPlayingPayload({
      recenttracks: {
        track: [
          { name: "Now", artist: "Artist", album: "Album", "@attr": { nowplaying: "true" } },
          { name: "Now", artist: "Artist", album: "Album", date: { uts: "1720000000" } },
          { name: "Repeat", artist: "Artist", album: "Album", date: { uts: "1720000100" } },
          { name: "repeat", artist: "artist", album: "Album", date: { uts: "1720000200" } },
          { name: "Older", artist: "Other", date: { uts: "1720000300" } },
        ],
      },
    });

    expect(result.status).toBe("playing");
    expect(result.recentTracks.map(track => track.title)).toEqual(["Repeat", "Older"]);
    expect(result.recentTracks.every(track => !track.isNowPlaying)).toBe(true);
  });

  it("consulta Last.fm sin exponer la respuesta arbitraria del upstream", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async () => new Response(JSON.stringify({ recenttracks: { track: [{ name: "Live", artist: "Artist", "@attr": { nowplaying: "true" } }] }, secret: "must-not-leak" }), { status: 200 })) as typeof fetch;
    try {
      const result = await getNowPlaying({ apiKey: "test-key", username: "Ruitzo" });
      expect(result).toMatchObject({ status: "playing", track: { title: "Live", artist: "Artist" } });
      expect(result).not.toHaveProperty("secret");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("normaliza Spotify y no repite la pista activa en recientes", () => {
    const result = normaliseSpotifyPayload(
      { item: { name: "Signal", artists: [{ name: "Ruitzo", external_urls: { spotify: "https://open.spotify.com/artist/artist" } }], album: { name: "Night Drive", images: [{ url: "https://i.scdn.co/image/cover" }] }, external_urls: { spotify: "https://open.spotify.com/track/active" } } },
      { items: [
        { played_at: "2026-12-06T16:00:00.000Z", track: { name: "Signal", artists: [{ name: "Ruitzo" }], album: { name: "Night Drive" } } },
        { played_at: "2026-12-06T15:00:00.000Z", track: { name: "Older", artists: [{ name: "Artist" }], album: { name: "Album" }, external_urls: { spotify: "https://open.spotify.com/track/older" } } },
      ] },
    );
    expect(result).toMatchObject({ status: "playing", source: "spotify", track: { title: "Signal", artist: "Ruitzo" } });
    expect(result.recentTracks.map(track => track.title)).toEqual(["Older"]);
  });

  it("rechaza enlaces que no sean del dominio público de Spotify", () => {
    const result = normaliseSpotifyPayload(null, { items: [{ track: { name: "Safe", artists: [{ name: "Artist" }], external_urls: { spotify: "https://evil.example/track" } } }] });
    expect(result.recentTracks[0]?.trackUrl).toBeUndefined();
  });

  it("usa Spotify como alternativa cuando Last.fm no responde", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn()
      .mockResolvedValueOnce(new Response("upstream unavailable", { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ item: { name: "Fallback", artists: [{ name: "Artist" }], album: { name: "Album" }, external_urls: { spotify: "https://open.spotify.com/track/fallback" } } }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ items: [] }), { status: 200 })) as typeof fetch;
    try {
      await expect(getCombinedNowPlaying()).resolves.toMatchObject({ source: "spotify", status: "playing", track: { title: "Fallback" } });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

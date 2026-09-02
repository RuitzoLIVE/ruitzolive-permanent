import { describe, expect, it, vi } from "vitest";
import { getNowPlaying, normaliseNowPlayingPayload } from "./lastfmNowPlaying";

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
});

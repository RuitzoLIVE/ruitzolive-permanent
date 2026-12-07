import { describe, expect, it, vi } from "vitest";

const getSpotifyAccessToken = vi.hoisted(() => vi.fn());
const invalidateSpotifyAccessToken = vi.hoisted(() => vi.fn());
vi.mock("./spotifyOAuth", () => ({ getSpotifyAccessToken, invalidateSpotifyAccessToken }));

import { getSpotifyListeningStats } from "./spotifyStats";

describe("Spotify listening stats fallback", () => {
  it("normalizes top artists and tracks without exposing raw responses", async () => {
    getSpotifyAccessToken.mockResolvedValue("test-access-token");
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ items: [{ name: "Artist", popularity: 88, external_urls: { spotify: "https://open.spotify.com/artist/artist" } }] }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ items: [{ name: "Track", popularity: 77, artists: [{ name: "Artist" }], album: { name: "Album", images: [{ url: "https://i.scdn.co/image/cover" }], external_urls: { spotify: "https://open.spotify.com/album/album" } }, external_urls: { spotify: "https://open.spotify.com/track/track" } }] }), { status: 200 })) as typeof fetch;
    try {
      const result = await getSpotifyListeningStats("7day");
      expect(result).toMatchObject({ available: true, source: "spotify", metricLabel: "afinidad Spotify", playcount: null, artists: [{ name: "Artist", playcount: 88 }], albums: [{ name: "Album", artworkUrl: "https://i.scdn.co/image/cover" }], tracks: [{ name: "Track", playcount: 77 }] });
      expect(result).not.toHaveProperty("access_token");
      expect((globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0]?.[0]).toContain("time_range=short_term");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("returns null when Spotify has no usable access token", async () => {
    getSpotifyAccessToken.mockResolvedValue(null);
    expect(await getSpotifyListeningStats("1month")).toBeNull();
  });
});

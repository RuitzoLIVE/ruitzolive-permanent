import { describe, expect, it } from "vitest";
import { buildSpotifyPlaylistsUrl, getSpotifyPlaylists, normalizeSpotifyPlaylist, SPOTIFY_PROFILE_ID } from "./spotifyPlaylists";

describe("Spotify playlists adapter", () => {
  it("normalizes only explicitly public non-collaborative metadata", () => {
    const playlist = normalizeSpotifyPlaylist({
      id: "abc123",
      name: "Ruitzo / Approved",
      description: "Curaduría",
      collaborative: false,
      public: true,
      tracks: { total: 12 },
      images: [{ url: "https://i.scdn.co/image/example" }],
      external_urls: { spotify: "https://open.spotify.com/playlist/abc123" },
    });
    expect(playlist).toMatchObject({ id: "abc123", name: "Ruitzo / Approved", collaborative: false, public: true, trackCount: 12 });
  });

  it("uses the current items.total field when Spotify returns it", () => {
    const playlist = normalizeSpotifyPlaylist({
      id: "current-response",
      name: "Current response",
      public: true,
      collaborative: false,
      items: { total: 37 },
      tracks: { total: 2 },
    });
    expect(playlist?.trackCount).toBe(37);
  });

  it("rejects non-Spotify links and private playlists", () => {
    expect(normalizeSpotifyPlaylist({ id: "private", name: "Private", public: false })).toBeNull();
    expect(normalizeSpotifyPlaylist({ id: "unknown", name: "Unknown" })).toBeNull();
    expect(normalizeSpotifyPlaylist({ id: "collab", name: "Collaborative", public: true, collaborative: true })).toBeNull();
    expect(normalizeSpotifyPlaylist({ id: "bad", name: "Bad", public: true, external_urls: { spotify: "http://example.com" } })).toBeNull();
  });

  it("builds bounded offset and limit parameters", () => {
    expect(buildSpotifyPlaylistsUrl({ offset: 40, limit: 20 })).toContain("limit=20&offset=40");
    expect(buildSpotifyPlaylistsUrl({ offset: -4, limit: 80 })).toContain("limit=50&offset=0");
    expect(buildSpotifyPlaylistsUrl({ offset: 0, limit: 20 })).toContain("/v1/me/playlists?");
    expect(buildSpotifyPlaylistsUrl({ offset: 0, limit: 20 })).not.toContain(`/users/${SPOTIFY_PROFILE_ID}/playlists`);
  });

  it("returns a safe unavailable state when server credentials are absent", async () => {
    const result = await getSpotifyPlaylists({ offset: 0, limit: 20 });
    expect(result.profileId).toBe(SPOTIFY_PROFILE_ID);
    if (!result.available) expect(result.playlists).toEqual([]);
  });
});

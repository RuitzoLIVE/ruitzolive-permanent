import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import PlaylistByRuitzoMusic, { playlistSections, spotifyProfile } from "./PlaylistByRuitzoMusic";

vi.mock("@/components/SiteFooter", () => ({ default: () => <footer data-testid="site-footer" /> }));
vi.mock("@/components/BrandMark", () => ({ default: () => <span>RZ</span> }));
vi.mock("@/lib/trpc", () => ({
  trpc: { spotify: { playlists: { useQuery: () => ({ isLoading: false, data: { available: false, playlists: [], profileId: "dlf3vrcxkqrlue59wqhw3hp4e", reason: "test" } }) } } },
}));

describe("Playlist by Ruitzo", () => {
  it("uses only the requested Spotify profile", () => {
    expect(spotifyProfile.id).toBe("dlf3vrcxkqrlue59wqhw3hp4e");
    expect(spotifyProfile.url).toContain(spotifyProfile.id);
  });

  it("exposes one public-only catalog section", () => {
    expect(playlistSections.map(section => section.id)).toEqual(["public"]);
    expect(playlistSections.every(section => section.state === "awaiting-public-catalog")).toBe(true);
  });

  it("renders a truthful public-only fallback without an OAuth CTA", () => {
    const markup = renderToStaticMarkup(<PlaylistByRuitzoMusic />);
    expect(markup).toContain("Playlists públicas.");
    expect(markup).toContain("REGISTRO PÚBLICO");
    expect(markup).toContain("Sin registro público disponible en este momento");
    expect(markup).not.toContain("Colaborativas.");
    expect(markup).not.toContain("Autorizar Spotify");
    expect(markup).toContain(spotifyProfile.id);
  });
});

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import PlaylistByRuitzoMusic, { playlistSections, spotifyProfile } from "./PlaylistByRuitzoMusic";

vi.mock("@/components/SiteFooter", () => ({ default: () => <footer data-testid="site-footer" /> }));
vi.mock("@/components/BrandMark", () => ({ default: () => <span>RZ</span> }));

describe("Playlist by Ruitzo Music", () => {
  it("uses only the requested Spotify profile", () => {
    expect(spotifyProfile.id).toBe("dlf3vrcxkqrlue59wqhw3hp4e");
    expect(spotifyProfile.url).toContain(spotifyProfile.id);
  });

  it("keeps public and collaborative areas separate", () => {
    expect(playlistSections.map(section => section.id)).toEqual(["public", "collaborative"]);
    expect(playlistSections.every(section => section.state === "awaiting-public-catalog")).toBe(true);
  });

  it("renders a truthful fallback instead of fabricated playlist data", () => {
    const markup = renderToStaticMarkup(<PlaylistByRuitzoMusic />);
    expect(markup).toContain("Playlists públicas.");
    expect(markup).toContain("Colaborativas.");
    expect(markup).toContain("Sin datos inventados.");
    expect(markup).toContain(spotifyProfile.id);
  });
});

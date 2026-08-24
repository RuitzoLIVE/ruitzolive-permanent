import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

import Media, { instagramReels, youtubeLongForm, youtubeShorts } from "./Media";

describe("Archivo multimedia", () => {
  it("clasifica las publicaciones verificadas por plataforma sin conservar el cartel temporal", () => {
    const markup = renderToStaticMarkup(<Media />);

    expect(markup).toContain("Archivo <em>multimedia</em>");
    expect(markup).toContain("Instagram");
    expect(markup).toContain("TikTok");
    expect(markup).toContain("YouTube");
    expect(markup).not.toContain("PROXIMAMENTE");
    expect(markup).not.toContain("Aquí habrá algo especial");
  });

  it("mantiene los enlaces y reproductores de las publicaciones públicas verificadas", () => {
    const markup = renderToStaticMarkup(<Media />);

    expect(instagramReels).toEqual([{ id: "C4-f6tbL1pF" }]);
    expect(youtubeLongForm).toHaveLength(16);
    expect(youtubeShorts).toHaveLength(13);
    expect(markup).toContain('src="https://www.instagram.com/reel/C4-f6tbL1pF/embed/captioned/"');
    expect(markup).toContain('href="https://www.instagram.com/reel/C4-f6tbL1pF/"');
    expect(markup).toContain('href="https://www.tiktok.com/@ruitzolive"');
    expect(markup).toContain('src="https://www.youtube-nocookie.com/embed/0cQVYRpCul0"');
    expect(markup).toContain('href="https://www.youtube.com/shorts/Dd0UYQLSz0k"');
  });
});

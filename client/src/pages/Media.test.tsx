// @vitest-environment jsdom
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

import Media, { instagramReels, youtubeLongForm, youtubeShorts } from "./Media";

afterEach(cleanup);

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
    expect(youtubeLongForm.every(video => Boolean(video.title))).toBe(true);
    expect(youtubeShorts.every(video => Boolean(video.title))).toBe(true);
    expect(markup).toContain('src="https://www.instagram.com/reel/C4-f6tbL1pF/embed/captioned/"');
    expect(markup).toContain('href="https://www.instagram.com/reel/C4-f6tbL1pF/"');
    expect(markup).toContain('href="https://www.tiktok.com/@ruitzolive"');
    expect(markup).toContain('src="https://www.youtube-nocookie.com/embed/0cQVYRpCul0"');
    expect(markup).toContain('href="https://www.youtube.com/shorts/Dd0UYQLSz0k"');
    expect(markup).toContain("En serio Paren Con esto....😞 | Lobotomy Dash Random [LVL GD]");
    expect(markup).toContain("QueCojonesTioWTFlolenplanholychit XD");
  });

  it("muestra skeletons accesibles mientras carga y los retira cuando el reproductor responde", () => {
    const { container } = render(<Media />);
    const frames = container.querySelectorAll<HTMLElement>("[data-embed-state]");

    expect(frames).toHaveLength(30);
    expect(frames[0].getAttribute("data-embed-state")).toBe("loading");
    expect(frames[0].getAttribute("aria-busy")).toBe("true");
    expect(screen.getAllByRole("status")[0].textContent).toContain("Cargando Reel 1 de RuitzoLIVE en Instagram.");

    fireEvent.load(screen.getByTitle("Reel 1 de RuitzoLIVE en Instagram"));

    expect(frames[0].getAttribute("data-embed-state")).toBe("ready");
    expect(frames[0].getAttribute("aria-busy")).toBe("false");
    expect(screen.getAllByRole("status")[0].textContent).toContain("Reel 1 de RuitzoLIVE en Instagram cargado.");
  });
});

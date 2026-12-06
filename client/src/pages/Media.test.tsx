// @vitest-environment jsdom
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

import Media, { EMBED_MAX_RETRIES, EMBED_TIMEOUT_MS, instagramReels, tiktokVideos, youtubeLongForm, youtubeShorts } from "./Media";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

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

    expect(instagramReels).toHaveLength(7);
    expect(tiktokVideos).toHaveLength(6);
    expect(instagramReels.every(reel => Boolean(reel.title))).toBe(true);
    expect(tiktokVideos.every(video => Boolean(video.title))).toBe(true);
    expect(instagramReels.every(reel => Boolean(reel.publishedAt && reel.publishedLabel))).toBe(true);
    expect(tiktokVideos.every(video => Boolean(video.publishedAt && video.publishedLabel))).toBe(true);
    expect(instagramReels[0]?.id).toBe("DYYvbrwh8A6");
    expect(tiktokVideos[0]?.id).toBe("7444388130368539960");
    expect(youtubeLongForm).toHaveLength(16);
    expect(youtubeShorts).toHaveLength(13);
    expect(youtubeLongForm.every(video => Boolean(video.title))).toBe(true);
    expect(youtubeShorts.every(video => Boolean(video.title))).toBe(true);
    expect(markup).toContain('src="https://www.instagram.com/reel/DYYvbrwh8A6/embed/captioned/"');
    expect(markup).toContain('href="https://www.instagram.com/reel/DJXYrRUyP8B/"');
    expect(markup).toContain("media-post__instagram-direct");
    expect(markup).toContain('src="/manus-storage/ruitzolive-reel-DJXYrRUyP8B-cover_d31f71b9.jpg"');
    expect(markup).toContain("Miniatura del Reel: CRINGE 100% REAL · clip de @fapparamoar");
    expect(markup).toContain("Este Reel se abre en Instagram para evitar que un control externo cubra el video.");
    expect(markup).not.toContain('src="https://www.instagram.com/reel/DJXYrRUyP8B/embed/captioned/"');
    expect(markup).toContain('src="https://www.tiktok.com/player/v1/7261438867302108421?description=1&amp;music_info=1&amp;rel=0"');
    expect(markup).toContain('href="https://www.tiktok.com/@ruitzolive/video/7319322287772126469"');
    expect(markup).toContain('src="https://www.youtube.com/embed/0cQVYRpCul0?rel=0&amp;modestbranding=1"');
    expect(markup).toContain('href="https://www.youtube.com/shorts/Dd0UYQLSz0k"');
    expect(markup).toContain("En serio Paren Con esto....😞 | Lobotomy Dash Random [LVL GD]");
    expect(markup).toContain("QueCojonesTioWTFlolenplanholychit XD");
    expect(markup).toContain("Brayan asi bn edgy 👀 · clip de @brayanthecrack_");
    expect(markup).toContain('dateTime="2024-12-04"');
    expect(markup).toContain("más recientes primero");
  });

  it("muestra skeletons accesibles mientras carga y los retira cuando el reproductor responde", () => {
    const { container } = render(<Media />);
    const frames = container.querySelectorAll<HTMLElement>("[data-embed-state]");

    expect(frames).toHaveLength(41);
    expect(frames[0].getAttribute("data-embed-state")).toBe("loading");
    expect(frames[0].getAttribute("aria-busy")).toBe("true");
    expect(screen.getAllByRole("status")[0].textContent).toContain("Cargando Reel 1 de RuitzoLIVE en Instagram.");

    fireEvent.load(screen.getByTitle("Reel 1 de RuitzoLIVE en Instagram"));

    expect(frames[0].getAttribute("data-embed-state")).toBe("ready");
    expect(frames[0].getAttribute("aria-busy")).toBe("false");
    expect(screen.getAllByRole("status")[0].textContent).toContain("Reel 1 de RuitzoLIVE en Instagram cargado.");
  });

  it("ofrece recuperación accesible y enlace directo si TikTok supera el timeout", () => {
    vi.useFakeTimers();
    render(<Media />);

    act(() => vi.advanceTimersByTime(EMBED_TIMEOUT_MS));

    expect(screen.getByText("Abrir TikTok 1 de RuitzoLIVE").closest("a")?.getAttribute("href")).toBe("https://www.tiktok.com/@ruitzolive/video/7444388130368539960");
    expect(screen.getAllByText("Contenido externo no disponible temporalmente")).not.toHaveLength(0);
    expect(screen.getAllByText("Este proveedor está tardando más de lo esperado. El sitio sigue funcionando.")).not.toHaveLength(0);
    expect(screen.getAllByRole("button", { name: `Reintentar (${EMBED_MAX_RETRIES})` })).not.toHaveLength(0);
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
  });

  it("permite reintentos manuales limitados y conserva el acceso original", () => {
    vi.useFakeTimers();
    const { container } = render(<Media />);
    const firstFrame = container.querySelector<HTMLElement>("[data-embed-provider='TikTok']");

    act(() => vi.advanceTimersByTime(EMBED_TIMEOUT_MS));
    fireEvent.click(within(firstFrame as HTMLElement).getByRole("button", { name: `Reintentar (${EMBED_MAX_RETRIES})` }));
    expect(firstFrame?.getAttribute("data-embed-attempt")).toBe("2");
    expect(firstFrame?.getAttribute("data-embed-state")).toBe("loading");

    act(() => vi.advanceTimersByTime(EMBED_TIMEOUT_MS));
    fireEvent.click(within(firstFrame as HTMLElement).getByRole("button", { name: "Reintentar (1)" }));
    expect(firstFrame?.getAttribute("data-embed-attempt")).toBe("3");

    act(() => vi.advanceTimersByTime(EMBED_TIMEOUT_MS));
    expect(screen.queryByRole("button", { name: "Reintentar (0)" })).toBeNull();
    expect(screen.getByText("Abrir TikTok 1 de RuitzoLIVE").closest("a")?.getAttribute("href")).toBe("https://www.tiktok.com/@ruitzolive/video/7444388130368539960");
  });
});

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Router as AppRouter } from "./App";
import { Router as WouterRouter } from "wouter";

vi.mock("./pages/Notifications", () => ({ default: () => <main>Centro de notificaciones</main> }));

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));
vi.mock("@/lib/trpc", () => ({
  trpc: { spotify: { playlists: { useQuery: () => ({ isLoading: false, data: { available: false, playlists: [], profileId: "dlf3vrcxkqrlue59wqhw3hp4e", reason: "test" } }) } }, blogger: { posts: { useQuery: () => ({ isLoading: false, isError: false, data: { posts: [], source: "test", fetchedAt: "2026-01-01T00:00:00.000Z" } }) } } },
}));

describe("public legal route integration", () => {
  it.each([
    ["/terminos-de-servicio", "Condiciones del Servicio"],
    ["/politica-de-privacidad", "Política de Privacidad"],
    ["/politica-de-Privacidad", "Política de Privacidad"],
  ])("renders the correct page for %s", (path, heading) => {
    const hook = () => [path, () => null] as [string, (nextPath: string) => void];
    const markup = renderToStaticMarkup(
      <WouterRouter hook={hook}>
        <AppRouter />
      </WouterRouter>,
    );

    expect(markup).toContain(heading);
    expect(markup).toContain('id="contenido-legal"');
  });

  it("renders the Spotify playlist page", () => {
    const hook = () => ["/playlistbyruitzomusic", () => null] as [string, (nextPath: string) => void];
    const markup = renderToStaticMarkup(
      <WouterRouter hook={hook}>
        <AppRouter />
      </WouterRouter>,
    );

    expect(markup).toContain("Playlist by");
    expect(markup).toContain("dlf3vrcxkqrlue59wqhw3hp4e");
  });

  it("renders the independent About Ruitzo page", () => {
    const hook = () => ["/acercaderuitzo", () => null] as [string, (nextPath: string) => void];
    const markup = renderToStaticMarkup(
      <WouterRouter hook={hook}>
        <AppRouter />
      </WouterRouter>,
    );

    expect(markup).toContain("Acerca");
    expect(markup).toContain("de Ruitzo.");
    expect(markup).toContain('id="acerca-main"');
  });

  it("renders the dedicated Blogger blog route", () => {
    const hook = () => ["/blog", () => null] as [string, (nextPath: string) => void];
    const markup = renderToStaticMarkup(
      <WouterRouter hook={hook}>
        <AppRouter />
      </WouterRouter>,
    );

    expect(markup).toContain("El blog");
    expect(markup).toContain("PUBLICACIONES DESDE BLOGGER");
    expect(markup).toContain('href="/feeds/posts/default"');
  });

  it("renders the authenticated notifications route", () => {
    const hook = () => ["/notificaciones", () => null] as [string, (nextPath: string) => void];
    const markup = renderToStaticMarkup(
      <WouterRouter hook={hook}>
        <AppRouter />
      </WouterRouter>,
    );

    expect(markup).toContain("Centro de notificaciones");
  });
});

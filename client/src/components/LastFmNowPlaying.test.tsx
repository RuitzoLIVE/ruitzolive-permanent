/** @vitest-environment jsdom */
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import LastFmNowPlaying, { getNewRecentTrackKeys } from "./LastFmNowPlaying";

const payload = {
  status: "idle",
  checkedAt: "2026-08-30T20:00:00.000Z",
  recentTracks: [
    { title: "Canción reciente", artist: "Artista Uno", album: "Álbum Uno", playedAt: "2026-08-30T19:55:00.000Z", trackUrl: "https://www.last.fm/music/Artista+Uno/_/Cancion" },
    { title: "Otra canción", artist: "Artista Dos", playedAt: "2026-08-30T19:40:00.000Z" },
  ],
};

describe("LastFmNowPlaying recent tracks", () => {
  it("identifica solo la pista nueva para la transición de entrada", () => {
    const previous = new Set(["pista anterior\u001fartista anterior\u001f"]);
    const tracks = [
      { title: "Pista anterior", artist: "Artista anterior" },
      { title: "Pista finalizada", artist: "Artista nueva" },
    ];

    expect(getNewRecentTrackKeys(previous, tracks)).toEqual(new Set(["pista finalizada\u001fartista nueva\u001f"]));
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("preserva el panel de silencio y muestra las reproducciones debajo", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(payload), { status: 200 }));

    render(<LastFmNowPlaying refreshMs={60_000} />);

    await waitFor(() => expect(screen.getByText("Reproducciones recientes")).toBeTruthy());
    expect(screen.getByText("No hay reproducción ahora")).toBeTruthy();
    expect(screen.getByText("Canción reciente")).toBeTruthy();
    expect(screen.getByText("Artista Uno · Álbum Uno")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Abrir Canción reciente en Last.fm" }).getAttribute("href")).toBe("https://www.last.fm/music/Artista+Uno/_/Cancion");
  });

  it("muestra la pista activa solo en Now Playing", async () => {
    const playingPayload = {
      status: "playing",
      checkedAt: "2026-08-30T20:00:00.000Z",
      track: { title: "Pista activa", artist: "Artista en vivo" },
      recentTracks: [
        { title: "Pista activa", artist: "Artista en vivo", isNowPlaying: true },
        { title: "Pista finalizada", artist: "Artista anterior", playedAt: "2026-08-30T19:55:00.000Z" },
      ],
    };
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(playingPayload), { status: 200 }));

    render(<LastFmNowPlaying refreshMs={60_000} />);

    await waitFor(() => expect(screen.getByText("Pista activa")).toBeTruthy());
    expect(screen.getByText("Pista finalizada")).toBeTruthy();
    expect(screen.getAllByText("Pista activa")).toHaveLength(1);
    expect(screen.getByLabelText("Reproduciendo Pista activa de Artista en vivo")).toBeTruthy();
  });
});

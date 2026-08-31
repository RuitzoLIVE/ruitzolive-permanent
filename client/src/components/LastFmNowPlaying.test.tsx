/** @vitest-environment jsdom */
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import LastFmNowPlaying from "./LastFmNowPlaying";

const payload = {
  status: "idle",
  checkedAt: "2026-08-30T20:00:00.000Z",
  recentTracks: [
    { title: "Canción reciente", artist: "Artista Uno", album: "Álbum Uno", playedAt: "2026-08-30T19:55:00.000Z", trackUrl: "https://www.last.fm/music/Artista+Uno/_/Cancion" },
    { title: "Otra canción", artist: "Artista Dos", playedAt: "2026-08-30T19:40:00.000Z" },
  ],
};

describe("LastFmNowPlaying recent tracks", () => {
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
});

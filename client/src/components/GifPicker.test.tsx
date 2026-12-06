/** @vitest-environment jsdom */
import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import GifPicker, { type GifItem, type GifProvider } from "./GifPicker";

const gifs: Record<GifProvider, GifItem[]> = {
  giphy: [{ id: "g-1", provider: "giphy", title: "GIPHY reaction", previewUrl: "https://media.giphy.com/preview.gif", mediaUrl: "https://media.giphy.com/full.gif", attributionUrl: "https://giphy.com/gifs/g-1" }],
  klipy: [{ id: "k-1", provider: "klipy", title: "KLIPY reaction", previewUrl: "https://media.klipy.com/preview.gif", mediaUrl: "https://media.klipy.com/full.gif", attributionUrl: "https://klipy.com/gifs/k-1" }],
};

afterEach(() => {
  cleanup();
});

describe("GifPicker", () => {
  it("muestra GIPHY por defecto y selecciona un GIF", async () => {
    const searchGifs = vi.fn(async (provider: GifProvider) => gifs[provider]);
    const onSelect = vi.fn();

    render(<GifPicker searchGifs={searchGifs} onSelect={onSelect} onClose={vi.fn()} debounceMs={0} />);

    await waitFor(() => expect(screen.getByRole("img", { name: "GIPHY reaction" })).toBeTruthy());
    expect(screen.getByText("Powered by GIPHY")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "GIPHY reaction" }));
    expect(onSelect).toHaveBeenCalledWith(gifs.giphy[0]);
  });

  it("cambia a KLIPY y usa su adaptador independiente", async () => {
    const searchGifs = vi.fn(async (provider: GifProvider) => gifs[provider]);

    render(<GifPicker searchGifs={searchGifs} onSelect={vi.fn()} onClose={vi.fn()} debounceMs={0} />);
    await waitFor(() => expect(screen.getByRole("img", { name: "GIPHY reaction" })).toBeTruthy());

    fireEvent.click(screen.getByRole("tab", { name: "KLIPY" }));
    await waitFor(() => expect(screen.getByRole("img", { name: "KLIPY reaction" })).toBeTruthy());
    expect(screen.getByText("Powered by KLIPY")).toBeTruthy();
    expect(searchGifs).toHaveBeenLastCalledWith("klipy", "");
  });

  it("envía la búsqueda con debounce y muestra el estado de carga", async () => {
    let resolveSearch!: (value: GifItem[]) => void;
    const searchGifs = vi.fn(() => new Promise<GifItem[]>(resolve => { resolveSearch = resolve; }));

    render(<GifPicker searchGifs={searchGifs} onSelect={vi.fn()} onClose={vi.fn()} debounceMs={20} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "reaction" } });

    expect(searchGifs).not.toHaveBeenCalled();
    await waitFor(() => expect(searchGifs).toHaveBeenCalledWith("giphy", "reaction"));
    expect(searchGifs).toHaveBeenCalledWith("giphy", "reaction");
    expect(screen.getByRole("status").textContent).toContain("Cargando GIFs");

    resolveSearch(gifs.giphy);
    await waitFor(() => expect(screen.getByRole("img", { name: "GIPHY reaction" })).toBeTruthy());
  });

  it("muestra error y permite cerrar el selector", async () => {
    const onClose = vi.fn();
    const searchGifs = vi.fn(async () => { throw new Error("network"); });

    render(<GifPicker searchGifs={searchGifs} onSelect={vi.fn()} onClose={onClose} debounceMs={0} />);
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("No se pudieron cargar los GIFs"));
    fireEvent.click(screen.getByRole("button", { name: "Cerrar selector" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

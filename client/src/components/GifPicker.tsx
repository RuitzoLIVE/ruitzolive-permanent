import React, { useEffect, useState } from "react";

export type GifProvider = "giphy" | "klipy";

export type GifItem = {
  id: string;
  provider: GifProvider;
  title: string;
  previewUrl: string;
  mediaUrl: string;
  attributionUrl: string;
};

export type GifSearch = (provider: GifProvider, query: string) => Promise<GifItem[]>;

type GifPickerProps = {
  searchGifs: GifSearch;
  onSelect: (gif: GifItem) => void;
  onClose: () => void;
  debounceMs?: number;
};

export default function GifPicker({ searchGifs, onSelect, onClose, debounceMs = 350 }: GifPickerProps) {
  const [provider, setProvider] = useState<GifProvider>("giphy");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<GifItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setError("");
      try {
        const nextItems = await searchGifs(provider, query.trim());
        if (!cancelled) setItems(nextItems);
      } catch {
        if (!cancelled) {
          setItems([]);
          setError("No se pudieron cargar los GIFs.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }, debounceMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [debounceMs, provider, query, searchGifs]);

  return (
    <section className="gif-picker" aria-label="Selector de GIFs">
      <header className="gif-picker__header">
        <strong>Insertar GIF</strong>
        <button type="button" onClick={onClose} aria-label="Cerrar selector">×</button>
      </header>

      <div className="gif-picker__providers" role="tablist" aria-label="Proveedor de GIFs">
        {(["giphy", "klipy"] as const).map(currentProvider => (
          <button
            key={currentProvider}
            type="button"
            role="tab"
            aria-selected={provider === currentProvider}
            onClick={() => setProvider(currentProvider)}
          >
            {currentProvider === "giphy" ? "GIPHY" : "KLIPY"}
          </button>
        ))}
      </div>

      <label>
        <span className="sr-only">Buscar GIFs</span>
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar GIFs…" />
      </label>

      {isLoading && <p role="status">Cargando GIFs…</p>}
      {error && <p role="alert">{error}</p>}
      {!isLoading && !error && items.length === 0 && <p>No hay GIFs para mostrar.</p>}

      <div className="gif-picker__grid" aria-live="polite">
        {items.map(gif => (
          <button key={`${gif.provider}-${gif.id}`} type="button" onClick={() => onSelect(gif)} title={gif.title}>
            <img src={gif.previewUrl} alt={gif.title || "GIF"} />
          </button>
        ))}
      </div>

      <small>Powered by {provider === "giphy" ? "GIPHY" : "KLIPY"}</small>
    </section>
  );
}

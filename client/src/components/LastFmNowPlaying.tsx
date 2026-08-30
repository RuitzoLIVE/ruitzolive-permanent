import { useEffect, useState } from "react";
import { AlertTriangle, Disc3, ExternalLink, Radio, RefreshCw, Signal, WifiOff } from "lucide-react";

type Track = { title: string; artist: string; album?: string; artworkUrl?: string; trackUrl?: string; artistUrl?: string };
type PanelState = { status: "playing"; track: Track; checkedAt: string } | { status: "idle"; checkedAt: string } | { status: "error"; message: string };

type Props = { endpoint?: string; username?: string; tagUrl?: string; refreshMs?: number };

async function loadNowPlaying(endpoint: string, signal: AbortSignal): Promise<PanelState> {
  const response = await fetch(endpoint, { signal, cache: "no-store" });
  const payload = (await response.json()) as PanelState;
  if (!response.ok || payload.status === "error") throw new Error("La señal musical no está disponible.");
  return payload;
}

export default function LastFmNowPlaying({ endpoint = "/api/now-playing", username = "Ruitzo", tagUrl = "https://www.last.fm/es/tag/ruitzo-approved", refreshMs = 30_000 }: Props) {
  const [state, setState] = useState<PanelState>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const update = async (isRefresh = false) => {
      setRefreshing(isRefresh);
      try {
        setState(await loadNowPlaying(endpoint, controller.signal));
      } catch {
        if (!controller.signal.aborted) setState({ status: "error", message: "La señal musical no respondió." });
      } finally {
        if (!controller.signal.aborted) { setLoading(false); setRefreshing(false); }
      }
    };
    void update();
    const interval = window.setInterval(() => void update(true), refreshMs);
    return () => { controller.abort(); window.clearInterval(interval); };
  }, [endpoint, refreshMs, retryToken]);

  const track = state?.status === "playing" ? state.track : undefined;
  const error = state?.status === "error";

  return (
    <div className="lastfm-now-playing" aria-live="polite">
      <div className="lastfm-now-playing__ambient" aria-hidden="true" />
      <section className="lastfm-now-playing__frame" aria-label="Reproductor de Last.fm">
        <header className="lastfm-now-playing__header">
          <span className="lastfm-now-playing__terminal">[ LAST.FM // {username.toUpperCase()} ]</span>
          <span className="lastfm-now-playing__status"><i className={refreshing ? "is-refreshing" : ""} /> {refreshing ? "SINCRONIZANDO" : "SEÑAL EN LÍNEA"} <b>//</b> {Math.round(refreshMs / 1000)}S</span>
        </header>
        <div className="lastfm-now-playing__rule" aria-hidden="true" />
        <div className="lastfm-now-playing__title">
          <p><Signal size={13} /> TRANSMISIÓN MUSICAL</p>
          <h3>NOW PLAYING</h3>
        </div>

        {loading ? (
          <section className="lastfm-now-playing__track lastfm-now-playing__loading" aria-label="Cargando música actual">
            <div className="lastfm-now-playing__cover" /><div className="lastfm-now-playing__loading-copy"><span /><span /><span /></div>
            <p>[ ESCANEANDO EL ESPECTRO... ]</p>
          </section>
        ) : error ? (
          <section className="lastfm-now-playing__state lastfm-now-playing__error" aria-label="Error al consultar Last.fm">
            <WifiOff size={27} /><div><p>[ SEÑAL INTERRUMPIDA ]</p><h4>No se pudo leer Last.fm</h4><span>El panel volverá a intentarlo automáticamente.</span></div>
            <button type="button" onClick={() => { setLoading(true); setRetryToken(value => value + 1); }}><RefreshCw size={14} /> REINTENTAR</button>
          </section>
        ) : track ? (
          <section className="lastfm-now-playing__track" aria-label={`Reproduciendo ${track.title} de ${track.artist}`}>
            <div className="lastfm-now-playing__cover-wrap">
              {track.artworkUrl ? <img src={track.artworkUrl} alt={`Portada de ${track.album ?? track.title}`} /> : <div className="lastfm-now-playing__cover lastfm-now-playing__cover--empty"><Disc3 size={39} /></div>}
              <span><Radio size={11} /> EN CURSO</span>
            </div>
            <div className="lastfm-now-playing__copy"><p>[ AHORA SONANDO ]</p><h4>{track.title}</h4><strong>{track.artist}</strong>{track.album && <small>{track.album}</small>}<div className="lastfm-now-playing__links">{track.trackUrl && <a href={track.trackUrl} target="_blank" rel="noreferrer">PISTA <ExternalLink size={12} /></a>}{track.artistUrl && <a href={track.artistUrl} target="_blank" rel="noreferrer">ARTISTA <ExternalLink size={12} /></a>}</div></div>
          </section>
        ) : (
          <section className="lastfm-now-playing__state" aria-label="No hay música en reproducción"><Disc3 size={28} /><div><p>[ CANAL EN SILENCIO ]</p><h4>No hay reproducción ahora</h4><span>Last.fm no ha confirmado una pista activa.</span></div></section>
        )}

        <footer className="lastfm-now-playing__footer"><a href={tagUrl} target="_blank" rel="noreferrer">[ Explorar Ruitzo-approved <ExternalLink size={14} /> ]</a><p><AlertTriangle size={11} /> DATOS DE ESCUCHA: LAST.FM / {username.toUpperCase()}</p></footer>
      </section>
    </div>
  );
}

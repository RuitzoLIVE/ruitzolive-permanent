import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, CalendarDays, Disc3, ExternalLink, Radio, RefreshCw, Signal, WifiOff } from "lucide-react";

type Track = { title: string; artist: string; album?: string; artworkUrl?: string; trackUrl?: string; artistUrl?: string };
type RecentTrack = Track & { playedAt?: string; isNowPlaying?: boolean };
type PanelState =
  | { status: "playing"; track: Track; recentTracks: RecentTrack[]; checkedAt: string; source?: "spotify" | "lastfm" }
  | { status: "idle"; recentTracks: RecentTrack[]; checkedAt: string; source?: "spotify" | "lastfm" }
  | { status: "error"; message: string };

type Props = { endpoint?: string; username?: string; tagUrl?: string; refreshMs?: number };

function recentTrackKey(track: RecentTrack): string {
  return [track.title, track.artist, track.album ?? ""]
    .map(value => value.trim().toLocaleLowerCase())
    .join("\u001f");
}

export function getNewRecentTrackKeys(previousKeys: ReadonlySet<string> | undefined, tracks: RecentTrack[]): Set<string> {
  if (!previousKeys) return new Set();
  return new Set(tracks.map(recentTrackKey).filter(key => !previousKeys.has(key)));
}

async function loadNowPlaying(endpoint: string, signal: AbortSignal): Promise<PanelState> {
  const response = await fetch(endpoint, { signal, cache: "no-store" });
  const payload = (await response.json()) as PanelState;
  if (!response.ok || payload.status === "error") throw new Error("La señal musical no está disponible.");
  return payload;
}

function formatPlayedAt(value?: string) {
  if (!value) return "Fecha no disponible";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function LastFmNowPlaying({ endpoint = "/api/now-playing", username = "Ruitzo", tagUrl = "https://www.last.fm/es/tag/ruitzo-approved", refreshMs = 30_000 }: Props) {
  const [state, setState] = useState<PanelState>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const previousRecentKeys = useRef<Set<string> | undefined>(undefined);
  const [enteringRecentKeys, setEnteringRecentKeys] = useState<Set<string>>(new Set());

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
  const recentTracks = state && state.status !== "error" ? state.recentTracks.filter(item => !item.isNowPlaying) : [];
  const error = state?.status === "error";
  const sourceLabel = state?.status !== "error" && state?.source === "spotify" ? "SPOTIFY" : "LAST.FM";

  useEffect(() => {
    const keys = recentTracks.map(recentTrackKey);
    const entering = getNewRecentTrackKeys(previousRecentKeys.current, recentTracks);
    previousRecentKeys.current = new Set(keys);
    if (entering.size > 0) setEnteringRecentKeys(entering);
  }, [recentTracks]);

  return (
    <div className="lastfm-now-playing" aria-live="polite">
      <div className="lastfm-now-playing__ambient" aria-hidden="true" />
      <section className="lastfm-now-playing__frame" aria-label="Reproductor de Last.fm">
        <header className="lastfm-now-playing__header">
          <span className="lastfm-now-playing__terminal">[ {sourceLabel} // {username.toUpperCase()} ]</span>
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
          <section className="lastfm-now-playing__state lastfm-now-playing__error" aria-label="Error al consultar la señal musical">
            <WifiOff size={27} /><div><p>[ SEÑAL INTERRUMPIDA ]</p><h4>No se pudo leer la señal musical</h4><span>Last.fm y Spotify no respondieron. El panel volverá a intentarlo automáticamente.</span></div>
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

        <section className="lastfm-recent" aria-labelledby="lastfm-recent-title">
          <div className="lastfm-recent__heading"><p><CalendarDays size={13} /> 02 / ARCHIVO RECIENTE</p><h4 id="lastfm-recent-title">Reproducciones recientes</h4><span>{sourceLabel === "SPOTIFY" ? "Las últimas pistas registradas por Spotify." : "Las últimas pistas registradas públicamente por Last.fm."}</span></div>
          {loading ? (
            <div className="lastfm-recent__loading" role="status" aria-label="Cargando reproducciones recientes"><span /><span /><span /></div>
          ) : recentTracks.length > 0 ? (
            <ol className="lastfm-recent__list">
              {recentTracks.map((item, index) => (
                <li key={`${item.trackUrl ?? item.title}-${item.playedAt ?? index}`} className={[item.isNowPlaying ? "is-current" : "", enteringRecentKeys.has(recentTrackKey(item)) ? "is-entering" : ""].filter(Boolean).join(" ")}>
                  {item.artworkUrl ? <img src={item.artworkUrl} alt="" loading="lazy" /> : <div className="lastfm-recent__art-placeholder" aria-hidden="true"><Disc3 size={18} /></div>}
                  <div className="lastfm-recent__meta"><strong>{item.title}</strong><span>{item.artist}{item.album ? ` · ${item.album}` : ""}</span><small>{item.isNowPlaying ? "Ahora sonando" : formatPlayedAt(item.playedAt)}</small></div>
                  {item.trackUrl && <a href={item.trackUrl} target="_blank" rel="noreferrer" aria-label={`Abrir ${item.title} en Last.fm`}><ExternalLink size={14} /></a>}
                </li>
              ))}
            </ol>
          ) : (
            <p className="lastfm-recent__empty">Last.fm todavía no ha publicado reproducciones recientes para este perfil.</p>
          )}
        </section>

        <footer className="lastfm-now-playing__footer"><a href={tagUrl} target="_blank" rel="noreferrer">[ Explorar Ruitzo-approved <ExternalLink size={14} /> ]</a><p><AlertTriangle size={11} /> DATOS DE ESCUCHA: {sourceLabel} / {username.toUpperCase()}</p></footer>
      </section>
    </div>
  );
}

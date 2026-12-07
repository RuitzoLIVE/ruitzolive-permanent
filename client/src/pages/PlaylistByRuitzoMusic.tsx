import React, { useEffect, useMemo, useState } from "react";
import SiteFooter from "@/components/SiteFooter";
import BrandMark from "@/components/BrandMark";
import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, Loader2, LockKeyhole, Music2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

export const spotifyProfile = {
  id: "dlf3vrcxkqrlue59wqhw3hp4e",
  name: "Ruitzo",
  url: "https://open.spotify.com/user/dlf3vrcxkqrlue59wqhw3hp4e",
} as const;

export type PlaylistSourceState = "awaiting-public-catalog" | "available";

export const playlistSections = [{
  id: "public",
  label: "01 / CATÁLOGO PÚBLICO",
  title: "Playlists públicas.",
  description: "Este espacio registra únicamente playlists marcadas como públicas por Spotify desde el perfil exacto indicado.",
  state: "awaiting-public-catalog" as PlaylistSourceState,
}] as const;

export const SPOTIFY_PAGE_SIZE = 20;

type SpotifyPlaylistCardProps = {
  playlist: {
    id: string;
    name: string;
    description: string;
    collaborative: boolean;
    trackCount: number;
    imageUrl: string | null;
    url: string;
  };
};

function SpotifyPlaylistCard({ playlist }: SpotifyPlaylistCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="spotify-playlist-card spotify-playlist-card--live">
      <div className="spotify-playlist-card__live-image">{playlist.imageUrl && !imageFailed ? <img src={playlist.imageUrl} alt={`Portada de ${playlist.name}`} loading="lazy" onError={() => setImageFailed(true)} /> : <Music2 size={24} aria-hidden="true" />}</div>
      <div className="spotify-playlist-card__body">
        <div className="spotify-playlist-card__topline"><span>PÚBLICA</span><span>{playlist.trackCount} pistas</span></div>
        <h3>{playlist.name}</h3>
        <p>{playlist.description || "Playlist pública de Ruitzo en Spotify."}</p>
      </div>
      <footer><span>Fuente: Spotify</span><a href={playlist.url} target="_blank" rel="noreferrer">Abrir playlist <ArrowUpRight size={14} /></a></footer>
    </article>
  );
}

export default function PlaylistByRuitzoMusic() {
  const [page, setPage] = useState(0);
  const [spotifyNotice, setSpotifyNotice] = useState<string | null>(null);
  const queryInput = useMemo(() => ({ offset: page * SPOTIFY_PAGE_SIZE, limit: SPOTIFY_PAGE_SIZE }), [page]);
  const playlistsQuery = trpc.spotify.playlists.useQuery(queryInput);
  const publicPlaylists = playlistsQuery.data?.available ? playlistsQuery.data.playlists : [];
  const totalPages = playlistsQuery.data?.available ? Math.max(1, Math.ceil(playlistsQuery.data.total / SPOTIFY_PAGE_SIZE)) : 0;
  const requiresReauthorization = Boolean(playlistsQuery.data?.requiresReauthorization);

  useEffect(() => {
    document.title = "Playlist by Ruitzo — RuitzoLIVE";
    const result = new URLSearchParams(window.location.search).get("spotify");
    if (result === "connected") {
      setSpotifyNotice("Spotify quedó conectado. Actualizando el catálogo público…");
      // El callback llega a esta misma página mientras la consulta puede tener
      // en caché el estado anterior (sin autorización). Revalidar aquí evita
      // que el usuario tenga que pulsar manualmente "Actualizar registro".
      void playlistsQuery.refetch();
    }
    if (result === "denied") setSpotifyNotice("Cancelaste la autorización de Spotify. El registro público no se modificó.");
    if (result === "state_error") setSpotifyNotice("No pudimos validar la autorización de Spotify. El registro público no se modificó.");
    if (result === "profile_mismatch") setSpotifyNotice("La cuenta autorizada no coincide con el perfil público configurado. No modificamos el catálogo.");
    if (result === "error") setSpotifyNotice("Spotify no pudo actualizar el registro. Conservamos el último catálogo verificado.");
    if (result) window.history.replaceState({}, "", window.location.pathname);
  }, [playlistsQuery.refetch]);

  return (
    <div className="site-shell spotify-playlist-page">
      <a className="skip-link" href="#spotify-content">Saltar al contenido principal</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / SPOTIFY 001</span><span>ARCHIVO DE PLAYLISTS</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><BrandMark /><span>Ruitzo<span>LIVE</span></span></a>
          <nav className="masthead__nav masthead__nav--static" aria-label="Navegación principal">
            <a href="/">Archivo</a><a href="/ruitzolistening">Listening</a><a href="/playlistbyruitzomusic" className="is-active" aria-current="page">Playlists</a>
          </nav>
          <a className="masthead__cta" href={spotifyProfile.url} target="_blank" rel="noreferrer">Abrir Spotify <ArrowUpRight size={16} /></a>
        </div>
      </header>

      <main id="spotify-content">
        <section className="spotify-playlist-hero" aria-labelledby="spotify-title">
          <div className="spotify-playlist-hero__copy">
            <p className="section-kicker"><span className="register-dot" /> RUITZO / CURADURÍA MUSICAL</p>
            <h1 id="spotify-title">Playlist by<br /><em>Ruitzo.</em></h1>
            <p>Un registro editorial del perfil exacto de Spotify. Aquí solo aparecen playlists públicas verificadas, sin mezclar funciones privadas ni otras categorías.</p>
          </div>
          <div className="spotify-playlist-hero__signal" aria-hidden="true"><Music2 size={34} /><span>SPOTIFY<br />PUBLIC</span></div>
        </section>

        <section className="spotify-profile-strip" aria-label="Perfil de Spotify verificado">
          <div className="spotify-profile-strip__icon"><Music2 size={24} /></div>
          <div><span className="section-kicker">PERFIL OBJETIVO</span><strong>{spotifyProfile.name}</strong><small>{spotifyProfile.id}</small></div>
          <a href={spotifyProfile.url} target="_blank" rel="noreferrer">Ver perfil <ExternalLink size={15} /></a>
        </section>

        <section className="spotify-playlist-directory" aria-labelledby="playlist-directory-title">
          <div className="spotify-playlist-directory__heading">
            <div><p className="section-kicker"><span className="register-dot" /> 01 / PLAYLISTS</p><h2 id="playlist-directory-title">El archivo<br />suena así.</h2></div>
            <div className="spotify-playlist-directory__tools"><span className="spotify-playlist-directory__count">{playlistsQuery.data?.available ? `${playlistsQuery.data.total} PLAYLISTS PÚBLICAS` : "REGISTRO PÚBLICO"}</span><button type="button" className="spotify-refresh-button" onClick={() => playlistsQuery.refetch()} disabled={playlistsQuery.isFetching}>{playlistsQuery.isFetching ? "Actualizando…" : "Actualizar registro"}</button>{requiresReauthorization && <a className="spotify-refresh-button" href="/api/auth/spotify/start?mode=catalog">Reautorizar Spotify</a>}</div>
          </div>
          {spotifyNotice && <div className="spotify-playlist-notice" role="status"><span>{spotifyNotice}</span><button type="button" onClick={() => setSpotifyNotice(null)} aria-label="Cerrar aviso">×</button></div>}
          {playlistsQuery.error && <div className="spotify-playlist-error" role="alert"><span>No pudimos leer el registro de Spotify. Puedes reintentar sin perder el último estado verificado.</span><button type="button" onClick={() => playlistsQuery.refetch()} disabled={playlistsQuery.isFetching}>Reintentar</button></div>}
          {playlistsQuery.isLoading && <div className="spotify-playlist-loading" role="status"><Loader2 className="spin" size={20} /> Consultando el catálogo público de Spotify…</div>}
          {!playlistsQuery.isLoading && playlistsQuery.data?.available && (
            <>
              <section className="spotify-playlist-subsection" aria-labelledby="spotify-public-title">
                <div className="spotify-playlist-subsection__heading"><h3 id="spotify-public-title">01 / Públicas</h3><span>{publicPlaylists.length} en esta página</span></div>
                {publicPlaylists.length > 0 ? <div className="spotify-playlist-grid">{publicPlaylists.map(playlist => <SpotifyPlaylistCard key={playlist.id} playlist={playlist} />)}</div> : <p className="spotify-playlist-empty">No hay playlists públicas en esta página.</p>}
              </section>
              {totalPages > 1 && <nav className="spotify-pagination" aria-label="Paginación de playlists">
                <button type="button" onClick={() => setPage(current => Math.max(0, current - 1))} disabled={page === 0 || playlistsQuery.isFetching} aria-label="Página anterior"><ChevronLeft size={16} /> Anterior</button>
                <span>Página {page + 1} de {totalPages}</span>
                <button type="button" onClick={() => setPage(current => Math.min(totalPages - 1, current + 1))} disabled={page >= totalPages - 1 || playlistsQuery.isFetching} aria-label="Página siguiente">Siguiente <ChevronRight size={16} /></button>
              </nav>}
            </>
          )}
          {!playlistsQuery.isLoading && !playlistsQuery.data?.available && <div className="spotify-playlist-grid">
            {playlistSections.map(section => (
              <article className="spotify-playlist-card spotify-playlist-card--public" key={section.id}>
                <div className="spotify-playlist-card__topline"><span>{section.label}</span><Music2 size={15} /></div>
                <div className="spotify-playlist-card__body">
                  <div className="spotify-playlist-card__mark"><LockKeyhole size={24} /></div>
                  <h3>{section.title}</h3>
                  <p>{section.description}</p>
                  <div className="spotify-playlist-card__status"><span /> Sin registro público disponible en este momento</div>
                </div>
                <footer><span>Fuente única: Spotify</span><a href={spotifyProfile.url} target="_blank" rel="noreferrer">Explorar perfil <ArrowUpRight size={14} /></a></footer>
              </article>
            ))}
          </div>}
        </section>

        <section className="spotify-playlist-note" aria-label="Disponibilidad de la integración">
          <div><span className="section-kicker"><LockKeyhole size={15} /> ESTADO DEL REGISTRO</span><h2>{requiresReauthorization ? "Reautoriza Spotify para actualizar." : playlistsQuery.data?.available ? "Catálogo público conectado." : "Registro público pendiente."}</h2></div>
          <p>{playlistsQuery.data?.available ? `Se registran únicamente ${playlistsQuery.data.total} playlists públicas del perfil exacto. Fuente: ${playlistsQuery.data.source === "cache" ? "último registro público verificado" : "Spotify en vivo"}.${requiresReauthorization ? " La conexión necesita renovarse para recuperar los permisos actuales." : ""}` : (playlistsQuery.data?.reason ?? "No se pudo actualizar el registro público; no se muestran datos privados ni inventados.")}</p>
        </section>
      </main>
      <SiteFooter description="Un registro público de las playlists de Ruitzo en Spotify." />
    </div>
  );
}

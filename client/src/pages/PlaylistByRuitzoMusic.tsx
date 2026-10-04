import React, { useEffect, useMemo, useState } from "react";
import SiteFooter from "@/components/SiteFooter";
import BrandMark from "@/components/BrandMark";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, ExternalLink, Loader2, LockKeyhole, Music2, Radio } from "lucide-react";
import { trpc } from "@/lib/trpc";

export const spotifyProfile = {
  id: "dlf3vrcxkqrlue59wqhw3hp4e",
  name: "Ruitzo",
  url: "https://open.spotify.com/user/dlf3vrcxkqrlue59wqhw3hp4e",
} as const;

export type PlaylistSourceState = "awaiting-public-catalog" | "available";

export const playlistSections = [
  {
    id: "public",
    label: "01 / CATÁLOGO PÚBLICO",
    title: "Playlists públicas.",
    description: "Este espacio queda reservado para las playlists que Spotify exponga públicamente desde el perfil exacto indicado.",
    state: "awaiting-public-catalog" as PlaylistSourceState,
  },
  {
    id: "collaborative",
    label: "02 / ZONA ESPECIAL",
    title: "Colaborativas.",
    description: "Las playlists colaborativas aparecerán aquí únicamente cuando Spotify entregue ese atributo de forma verificable.",
    state: "awaiting-public-catalog" as PlaylistSourceState,
  },
] as const;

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
  return (
    <article className={`spotify-playlist-card spotify-playlist-card--live ${playlist.collaborative ? "spotify-playlist-card--collaborative" : ""}`}>
      <div className="spotify-playlist-card__live-image">{playlist.imageUrl ? <img src={playlist.imageUrl} alt="" /> : <Music2 size={24} />}</div>
      <div className="spotify-playlist-card__body">
        <div className="spotify-playlist-card__topline"><span>{playlist.collaborative ? "COLABORATIVA" : "PÚBLICA"}</span><span>{playlist.trackCount} pistas</span></div>
        <h3>{playlist.name}</h3>
        <p>{playlist.description || "Playlist pública de Ruitzo en Spotify."}</p>
      </div>
      <footer><span>Fuente: Spotify</span><a href={playlist.url} target="_blank" rel="noreferrer">Abrir playlist <ArrowUpRight size={14} /></a></footer>
    </article>
  );
}

export default function PlaylistByRuitzoMusic() {
  const [page, setPage] = useState(0);
  const queryInput = useMemo(() => ({ offset: page * SPOTIFY_PAGE_SIZE, limit: SPOTIFY_PAGE_SIZE }), [page]);
  const playlistsQuery = trpc.spotify.playlists.useQuery(queryInput);
  const publicPlaylists = playlistsQuery.data?.available ? playlistsQuery.data.playlists.filter(playlist => !playlist.collaborative) : [];
  const collaborativePlaylists = playlistsQuery.data?.available ? playlistsQuery.data.playlists.filter(playlist => playlist.collaborative) : [];
  const totalPages = playlistsQuery.data?.available ? Math.max(1, Math.ceil(playlistsQuery.data.total / SPOTIFY_PAGE_SIZE)) : 0;
  useEffect(() => {
    document.title = "Playlist by Ruitzo — RuitzoLIVE";
  }, []);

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
            <p>Una puerta editorial al perfil de Spotify que acompaña el archivo. Música seleccionada, sin mezclar perfiles ni inventar catálogos.</p>
          </div>
          <div className="spotify-playlist-hero__signal" aria-hidden="true"><Music2 size={34} /><span>SPOTIFY<br />SIGNAL</span></div>
        </section>

        <section className="spotify-profile-strip" aria-label="Perfil de Spotify verificado">
          <div className="spotify-profile-strip__icon"><Music2 size={24} /></div>
          <div><span className="section-kicker">PERFIL OBJETIVO</span><strong>{spotifyProfile.name}</strong><small>{spotifyProfile.id}</small></div>
          <a href={spotifyProfile.url} target="_blank" rel="noreferrer">Ver perfil <ExternalLink size={15} /></a>
        </section>

        <section className="spotify-playlist-directory" aria-labelledby="playlist-directory-title">
          <div className="spotify-playlist-directory__heading">
            <div><p className="section-kicker"><span className="register-dot" /> 01 / PLAYLISTS</p><h2 id="playlist-directory-title">El archivo<br />suena así.</h2></div>
            <span className="spotify-playlist-directory__count">{playlistsQuery.data?.available ? `${playlistsQuery.data.total} PLAYLISTS` : "2 SECCIONES"}</span>
          </div>
          {playlistsQuery.isLoading && <div className="spotify-playlist-loading" role="status"><Loader2 className="spin" size={20} /> Consultando el catálogo público de Spotify…</div>}
          {!playlistsQuery.isLoading && playlistsQuery.data?.available && (
            <>
              <section className="spotify-playlist-subsection" aria-labelledby="spotify-public-title">
                <div className="spotify-playlist-subsection__heading"><h3 id="spotify-public-title">01 / Públicas</h3><span>{publicPlaylists.length} en esta página</span></div>
                {publicPlaylists.length > 0 ? <div className="spotify-playlist-grid">{publicPlaylists.map((playlist) => <SpotifyPlaylistCard key={playlist.id} playlist={playlist} />)}</div> : <p className="spotify-playlist-empty">No hay playlists públicas en esta página.</p>}
              </section>
              <section className="spotify-playlist-subsection spotify-playlist-subsection--collaborative" aria-labelledby="spotify-collaborative-title">
                <div className="spotify-playlist-subsection__heading"><h3 id="spotify-collaborative-title">02 / Colaborativas</h3><span>{collaborativePlaylists.length} en esta página</span></div>
                {collaborativePlaylists.length > 0 ? <div className="spotify-playlist-grid">{collaborativePlaylists.map((playlist) => <SpotifyPlaylistCard key={playlist.id} playlist={playlist} />)}</div> : <p className="spotify-playlist-empty">No hay playlists colaborativas en esta página.</p>}
              </section>
              {totalPages > 1 && <nav className="spotify-pagination" aria-label="Paginación de playlists">
                <button type="button" onClick={() => setPage(current => Math.max(0, current - 1))} disabled={page === 0 || playlistsQuery.isFetching} aria-label="Página anterior"><ChevronLeft size={16} /> Anterior</button>
                <span>Página {page + 1} de {totalPages}</span>
                <button type="button" onClick={() => setPage(current => Math.min(totalPages - 1, current + 1))} disabled={page >= totalPages - 1 || playlistsQuery.isFetching} aria-label="Página siguiente">Siguiente <ChevronRight size={16} /></button>
              </nav>}
            </>
          )}
          {!playlistsQuery.isLoading && !playlistsQuery.data?.available && <div className="spotify-playlist-grid">
            {playlistSections.map((section) => (
              <article className={`spotify-playlist-card spotify-playlist-card--${section.id}`} key={section.id}>
                <div className="spotify-playlist-card__topline"><span>{section.label}</span><Radio size={15} /></div>
                <div className="spotify-playlist-card__body">
                  <div className="spotify-playlist-card__mark">{section.id === "collaborative" ? <Check size={24} /> : <LockKeyhole size={24} />}</div>
                  <h3>{section.title}</h3>
                  <p>{section.description}</p>
                  <div className="spotify-playlist-card__status"><span /> Catálogo pendiente de exposición pública verificable</div>
                </div>
                <footer><span>Fuente única: Spotify</span><a href={spotifyProfile.url} target="_blank" rel="noreferrer">Explorar perfil <ArrowUpRight size={14} /></a></footer>
              </article>
            ))}
          </div>}
        </section>

        <section className="spotify-playlist-note" aria-label="Disponibilidad de la integración">
          <div><span className="section-kicker"><LockKeyhole size={15} /> ESTADO DE LA INTEGRACIÓN</span><h2>{playlistsQuery.data?.available ? "Catálogo conectado." : playlistsQuery.data?.authorized ? "Spotify conectado." : "OAuth pendiente."}</h2></div>
          <p>{playlistsQuery.data?.available ? `Spotify entregó ${playlistsQuery.data.total} playlists del perfil exacto. Se muestran ${SPOTIFY_PAGE_SIZE} por página y las colaborativas se separan usando el atributo oficial de Spotify.` : (playlistsQuery.data?.reason ?? "La API de Spotify exige autorización para listar playlists. El sitio conserva el perfil exacto y no presenta datos inventados mientras falta la configuración segura del servidor.")}</p>
          {!playlistsQuery.data?.available && !playlistsQuery.data?.authorized && <a className="spotify-connect-link" href="/api/auth/spotify/start">Autorizar Spotify <ArrowUpRight size={15} /></a>}
        </section>
      </main>
      <SiteFooter description="Una curaduría musical conectada con Spotify." />
    </div>
  );
}

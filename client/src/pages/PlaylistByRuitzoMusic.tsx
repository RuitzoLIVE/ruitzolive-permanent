import React, { useEffect } from "react";
import SiteFooter from "@/components/SiteFooter";
import BrandMark from "@/components/BrandMark";
import { ArrowUpRight, Check, ExternalLink, LockKeyhole, Music2, Radio } from "lucide-react";

export const spotifyProfile = {
  id: "dlf3vrcxkqrlue59wqhw3hp4e",
  name: "Ruitzo Music",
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

export default function PlaylistByRuitzoMusic() {
  useEffect(() => {
    document.title = "Playlist by Ruitzo Music — RuitzoLIVE";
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
            <h1 id="spotify-title">Playlist by<br /><em>Ruitzo Music.</em></h1>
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
            <span className="spotify-playlist-directory__count">2 SECCIONES</span>
          </div>
          <div className="spotify-playlist-grid">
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
          </div>
        </section>

        <section className="spotify-playlist-note" aria-label="Disponibilidad de la integración">
          <div><span className="section-kicker"><LockKeyhole size={15} /> ESTADO DE LA INTEGRACIÓN</span><h2>Sin datos inventados.</h2></div>
          <p>La API de Spotify exige un token autorizado para listar playlists de un usuario. El sitio conserva el perfil exacto y muestra esta señal hasta que exista una fuente pública verificable; así se evita presentar playlists de otra cuenta o datos obsoletos.</p>
        </section>
      </main>
      <SiteFooter description="Una curaduría musical conectada con Spotify." />
    </div>
  );
}

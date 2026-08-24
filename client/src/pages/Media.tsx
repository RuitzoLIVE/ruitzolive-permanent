import React from "react";
import SiteFooter from "@/components/SiteFooter";
import { ArrowLeft, ArrowUpRight, ExternalLink, Instagram, Play, Youtube } from "lucide-react";

type YouTubePublication = {
  id: string;
  format: "Video" | "Short";
};

export const instagramReels = [{ id: "C4-f6tbL1pF" }] as const;

export const youtubeLongForm: readonly YouTubePublication[] = [
  { id: "0cQVYRpCul0", format: "Video" },
  { id: "QYnhkRPanMI", format: "Video" },
  { id: "9Lq_EQIHLnQ", format: "Video" },
  { id: "tIzFstyg6a4", format: "Video" },
  { id: "18zXwWh5z3c", format: "Video" },
  { id: "QFPq_dk_fco", format: "Video" },
  { id: "cJv5L8Kj1mc", format: "Video" },
  { id: "vo0idcaW-os", format: "Video" },
  { id: "e495Xq_AWZM", format: "Video" },
  { id: "JN96xWB2LJ8", format: "Video" },
  { id: "TBOWPXxnoLI", format: "Video" },
  { id: "UjKqGK_YkPs", format: "Video" },
  { id: "mbgsWyvgtUc", format: "Video" },
  { id: "mUjLz-dYKjk", format: "Video" },
  { id: "ywEPUzTwlu4", format: "Video" },
  { id: "0aBTOJFOjig", format: "Video" },
];

export const youtubeShorts: readonly YouTubePublication[] = [
  { id: "phQiSGZB-sI", format: "Short" },
  { id: "BBydzFyZB0E", format: "Short" },
  { id: "I08WcGddib4", format: "Short" },
  { id: "SOfa2N4spec", format: "Short" },
  { id: "PFtEay7o5EM", format: "Short" },
  { id: "wYVwx3CoAEo", format: "Short" },
  { id: "CT9v4J7K4vQ", format: "Short" },
  { id: "ljHrXtLNUjs", format: "Short" },
  { id: "c3jBqRG9Mrc", format: "Short" },
  { id: "JXDSFNK1IRU", format: "Short" },
  { id: "aZpE-3yTJi0", format: "Short" },
  { id: "9j4dsyLdud8", format: "Short" },
  { id: "Dd0UYQLSz0k", format: "Short" },
];

const videoHref = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;
const shortHref = (videoId: string) => `https://www.youtube.com/shorts/${videoId}`;

export default function Media() {
  return (
    <div className="site-shell media-page">
      <a className="skip-link" href="#media-main">Saltar al contenido principal</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / MEDIA 001</span><span>ARCHIVO MULTIPLATAFORMA</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><span className="brand__mark brand__mark--type">RZ</span><span>Ruitzo<span>LIVE</span></span></a>
          <nav className="masthead__nav masthead__nav--static" aria-label="Navegación principal">
            <a href="/">Archivo</a>
            <a href="/ruitzolistening">Listening</a>
            <a className="is-active" href="/media">Media</a>
          </nav>
          <a className="masthead__cta" href="/">Volver al archivo <ArrowUpRight size={16} /></a>
        </div>
      </header>

      <main id="media-main">
        <section className="media-archive-hero" aria-labelledby="media-title">
          <div className="media-archive-hero__number" aria-hidden="true">001</div>
          <div>
            <p className="section-kicker"><span className="register-dot" /> Selección pública</p>
            <h1 id="media-title">Archivo <em>multimedia</em></h1>
            <p>Reels, TikToks y videos publicados por RuitzoLIVE, organizados por plataforma para consultar cada canal sin mezclar formatos.</p>
          </div>
          <a className="media-archive-hero__back" href="/"><ArrowLeft size={16} /> Volver al archivo</a>
        </section>

        <section className="media-platform media-platform--instagram" aria-labelledby="instagram-title">
          <div className="media-platform__heading">
            <div>
              <p className="section-kicker"><Instagram size={15} /> Plataforma 01</p>
              <h2 id="instagram-title">Instagram <em>Reels</em></h2>
            </div>
            <a className="media-platform__profile" href="https://www.instagram.com/ruitzolive/" target="_blank" rel="noreferrer">Ver perfil <ArrowUpRight size={16} /></a>
          </div>
          <p className="media-platform__intro">Reels públicos verificados desde el perfil de Instagram. Cada tarjeta conserva un acceso directo a su publicación original.</p>
          <div className="media-instagram-grid">
            {instagramReels.map((reel, index) => (
              <article className="media-post media-post--instagram" key={reel.id}>
                <div className="media-post__topline"><span>REEL {String(index + 1).padStart(2, "0")}</span><span>INSTAGRAM</span></div>
                <div className="media-post__frame media-post__frame--instagram">
                  <iframe
                    src={`https://www.instagram.com/reel/${reel.id}/embed/captioned/`}
                    title={`Reel ${index + 1} de RuitzoLIVE en Instagram`}
                    loading="lazy"
                    allowTransparency
                  />
                </div>
                <a className="media-post__action" href={`https://www.instagram.com/reel/${reel.id}/`} target="_blank" rel="noreferrer">Abrir reel <ExternalLink size={15} /></a>
              </article>
            ))}
          </div>
        </section>

        <section className="media-platform media-platform--tiktok" aria-labelledby="tiktok-title">
          <div className="media-platform__heading">
            <div>
              <p className="section-kicker"><span className="media-platform__wordmark">TIKTOK</span> Plataforma 02</p>
              <h2 id="tiktok-title">TikTok</h2>
            </div>
            <a className="media-platform__profile" href="https://www.tiktok.com/@ruitzolive" target="_blank" rel="noreferrer">Ver perfil <ArrowUpRight size={16} /></a>
          </div>
          <article className="media-profile-card media-profile-card--tiktok">
            <div>
              <p className="media-profile-card__eyebrow">Archivo del perfil</p>
              <h3>Todos los TikToks, desde su fuente.</h3>
              <p>El perfil público es la fuente vigente del catálogo. TikTok no expuso enlaces individuales verificables en la revisión actual, por lo que no se incorporan reproductores que puedan llevar a una publicación incorrecta.</p>
            </div>
            <a className="media-post__action" href="https://www.tiktok.com/@ruitzolive" target="_blank" rel="noreferrer">Abrir @ruitzolive <ExternalLink size={15} /></a>
          </article>
        </section>

        <section className="media-platform media-platform--youtube" aria-labelledby="youtube-title">
          <div className="media-platform__heading">
            <div>
              <p className="section-kicker"><Youtube size={15} /> Plataforma 03</p>
              <h2 id="youtube-title">YouTube <em>archivo</em></h2>
            </div>
            <a className="media-platform__profile" href="https://www.youtube.com/@ruitzolive" target="_blank" rel="noreferrer">Ver canal <ArrowUpRight size={16} /></a>
          </div>
          <p className="media-platform__intro">29 publicaciones reproducibles verificadas desde las pestañas públicas de videos y Shorts del canal. Cada reproducción usa el reproductor de privacidad mejorada de YouTube y conserva su enlace original.</p>

          <div className="media-subsection">
            <div className="media-subsection__heading"><h3>Videos</h3><span>{youtubeLongForm.length} publicados</span></div>
            <div className="media-youtube-grid">
              {youtubeLongForm.map((video, index) => (
                <article className="media-post media-post--youtube" key={video.id}>
                  <div className="media-post__topline"><span>VIDEO {String(index + 1).padStart(2, "0")}</span><span>YOUTUBE</span></div>
                  <div className="media-post__frame media-post__frame--video">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${video.id}`}
                      title={`Reproductor de YouTube: video ${index + 1} de RuitzoLIVE`}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                  <a className="media-post__action" href={videoHref(video.id)} target="_blank" rel="noreferrer">Ver video <ExternalLink size={15} /></a>
                </article>
              ))}
            </div>
          </div>

          <div className="media-subsection">
            <div className="media-subsection__heading"><h3>Shorts</h3><span>{youtubeShorts.length} publicados</span></div>
            <div className="media-shorts-grid">
              {youtubeShorts.map((short, index) => (
                <article className="media-post media-post--short" key={short.id}>
                  <div className="media-post__topline"><span>SHORT {String(index + 1).padStart(2, "0")}</span><span>YOUTUBE</span></div>
                  <div className="media-post__frame media-post__frame--short">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${short.id}`}
                      title={`Reproductor de YouTube: Short ${index + 1} de RuitzoLIVE`}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                  <a className="media-post__action" href={shortHref(short.id)} target="_blank" rel="noreferrer"><Play size={14} /> Ver Short</a>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter description="Archivo público de Instagram, TikTok y YouTube." />
    </div>
  );
}

import React, { useEffect, useState } from "react";
import SiteFooter from "@/components/SiteFooter";
import { ArrowLeft, ArrowUpRight, ExternalLink, Instagram, Play, Youtube } from "lucide-react";

type YouTubePublication = {
  id: string;
  format: "Video" | "Short";
  title: string;
};

type SocialPublication = {
  id: string;
  title: string;
};

export const instagramReels: readonly SocialPublication[] = [
  { id: "DYYvbrwh8A6", title: "Reel de Instagram · 01" },
  { id: "DUUdb1zDDsj", title: "Reel de Instagram · 02" },
  { id: "DUCy2jWjYiK", title: "Reel de Instagram · 03" },
  { id: "DTjuBScDOjl", title: "Reel de Instagram · 04" },
  { id: "DSeNJPXjCa8", title: "Reel de Instagram · 05" },
  { id: "DRtQG2ojCiN", title: "Reel de Instagram · 06" },
  { id: "DJXYrRUyP8B", title: "Reel de Instagram · 07" },
];

export const tiktokVideos: readonly SocialPublication[] = [
  { id: "7261438867302108421", title: "Fernanflolf pierde la compostura #ytph #fyp #fernanfloo" },
  { id: "7361543173832969480", title: "#CapCut #ytph_tiktok · Lo más Random que hice xd" },
  { id: "7444388130368539960", title: "@fapparaclips · #fapparamoar en Twitch | LoCritica" },
  { id: "7392134105590238469", title: "nose que acabo de hacer · #CapCut #fernanfloo #edit" },
  { id: "7333768692838239493", title: "De verdad Paren con esto 😭 xdd #geometrydash #lobotomy" },
  { id: "7319322287772126469", title: "GD LV de los momos #geometrydashlevelmeme" },
];

export const youtubeLongForm: readonly YouTubePublication[] = [
  { id: "0cQVYRpCul0", format: "Video", title: "#fapparamoar en #Twitch | ahora sí diré que..... s3l3f1ltr0L@n0p0r4lf4p xd" },
  { id: "QYnhkRPanMI", format: "Video", title: "#soy_epic en #Twitch | 🤩🤩EL GORDO REVIVIÓ🤩🤩 | !tacosdesal | !redes: soy_epicwe" },
  { id: "9Lq_EQIHLnQ", format: "Video", title: "#fapparamoar en #Twitch | OtravezTirandoVerdadesCalbroRata? heh" },
  { id: "tIzFstyg6a4", format: "Video", title: "En serio Paren Con esto....😞 | Lobotomy Dash Random [LVL GD]" },
  { id: "18zXwWh5z3c", format: "Video", title: "WHAT (GD LVL)" },
  { id: "QFPq_dk_fco", format: "Video", title: "amigo que es esto XD" },
  { id: "cJv5L8Kj1mc", format: "Video", title: "TIKTOKS RANDOM 12" },
  { id: "vo0idcaW-os", format: "Video", title: "XD #17 | TIKTOKS RANDOM 10 | #tiktok #memes #tercermundista #cringe #memesrandom" },
  { id: "e495Xq_AWZM", format: "Video", title: "XD #16 TIKTOKS RANDOM 9 | ESTE VIDEO NO TIENE SENTIDO #tiktok #tercermundista #memes #xd" },
  { id: "JN96xWB2LJ8", format: "Video", title: "XD#14 Tiktoks Random 7" },
  { id: "TBOWPXxnoLI", format: "Video", title: "XD #13 TIKTOKS RANDOM 6 O TERCERMUNDISTAS YA LO KE SEA PUES XD" },
  { id: "UjKqGK_YkPs", format: "Video", title: "XD #12 Tiktoks Randoms 5 #tiktok #random #tiktokviral #cringe" },
  { id: "mbgsWyvgtUc", format: "Video", title: "XD #11 (TIKTOKS TERCERMUNDISTAS) Parte 4 #Tiktok #Cringe" },
  { id: "mUjLz-dYKjk", format: "Video", title: "XD #10 (Tiktoks Tercermundistas) Parte 3" },
  { id: "ywEPUzTwlu4", format: "Video", title: "XD #9 (Tiktoks Tercermundistas) Parte 2" },
  { id: "0aBTOJFOjig", format: "Video", title: "XD #8 (Tiktoks Tercermundistas)" },
];

export const youtubeShorts: readonly YouTubePublication[] = [
  { id: "phQiSGZB-sI", format: "Short", title: "QueCojonesTioWTFlolenplanholychit XD | #clips #twitchstreamer #random #xd" },
  { id: "BBydzFyZB0E", format: "Short", title: "Que te gusta el que? 🤨📷 #twitch #xd #roblox #clips #random #humor #twitchclips" },
  { id: "I08WcGddib4", format: "Short", title: "*Hace Un Rito Satanico e invoca a Mutumbú* 😨 #twitchclips #twitchstreamer #clips #random #reels" },
  { id: "SOfa2N4spec", format: "Short", title: "Brayan asi bn edgy 👀 | #fyp #twitch #clips #random #twitchclips #memes #humor #stream" },
  { id: "PFtEay7o5EM", format: "Short", title: "uy qué milagro 🗣️💥🗣️💥🗣️ | el del clip: @Brayanfthecrack #reels #roblox #streamer #funny #twitch" },
  { id: "wYVwx3CoAEo", format: "Short", title: "Creé que ganó el pibe | el del clip @Brayanfthecrack #roblox #reels #streamer #twitch #twitchclips" },
  { id: "CT9v4J7K4vQ", format: "Short", title: "#fapparamoar en #Twitch | Aqui el Rata Criticas Al Habla (Dices puras verdades cabron :v)" },
  { id: "ljHrXtLNUjs", format: "Short", title: "Esto era lost media ahora ya no lo es 👀 #bobesponja #retro #lostmedia" },
  { id: "c3jBqRG9Mrc", format: "Short", title: "Un Manguito XDDD 🍋#memes" },
  { id: "JXDSFNK1IRU", format: "Short", title: "Una Ameñaza 😱" },
  { id: "aZpE-3yTJi0", format: "Short", title: "XDD" },
  { id: "9j4dsyLdud8", format: "Short", title: "MAMAWEBO XD!" },
  { id: "Dd0UYQLSz0k", format: "Short", title: "Bobid XD" },
];

const videoHref = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;
const shortHref = (videoId: string) => `https://www.youtube.com/shorts/${videoId}`;

type MediaEmbedProps = React.ComponentPropsWithoutRef<"iframe"> & {
  frameClassName: string;
  statusLabel: string;
  fallbackHref?: string;
  fallbackLabel?: string;
};

export function MediaEmbed({ frameClassName, statusLabel, fallbackHref, fallbackLabel = "Abrir publicación original", onError, onLoad, ...iframeProps }: MediaEmbedProps) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    if (state !== "loading") return;

    const timeoutId = window.setTimeout(() => setState("error"), 12_000);
    return () => window.clearTimeout(timeoutId);
  }, [state]);

  const handleLoad: React.ReactEventHandler<HTMLIFrameElement> = event => {
    setState("ready");
    onLoad?.(event);
  };

  const handleError: React.ReactEventHandler<HTMLIFrameElement> = event => {
    setState("error");
    onError?.(event);
  };

  const statusMessage = state === "ready"
    ? `${statusLabel} cargado.`
    : state === "error"
      ? `No se pudo cargar ${statusLabel}. Usa el enlace directo de la publicación.`
      : `Cargando ${statusLabel}.`;

  return (
    <div className={`${frameClassName} media-post__frame--embed is-${state}`} data-embed-state={state} aria-busy={state === "loading"}>
      <div className="media-embed-placeholder" aria-hidden={state !== "error"}>
        <span className="media-embed-placeholder__shimmer" />
        <span className="media-embed-placeholder__eyebrow">Archivo multimedia</span>
        <span className="media-embed-placeholder__line" />
        <span className="media-embed-placeholder__line media-embed-placeholder__line--short" />
        <span className="media-embed-placeholder__label">{state === "error" ? "Embed no disponible" : "Cargando reproductor"}</span>
        {state === "error" && fallbackHref ? <a className="media-embed-placeholder__recovery" href={fallbackHref} target="_blank" rel="noreferrer">{fallbackLabel} <ExternalLink size={14} /></a> : null}
      </div>
      <iframe {...iframeProps} onLoad={handleLoad} onError={handleError} />
      <span className="sr-only" role="status" aria-live="polite">{statusMessage}</span>
    </div>
  );
}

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
          <p className="media-platform__intro">Siete Reels proporcionados por RuitzoLIVE. Cada tarjeta conserva un acceso directo a la publicación original si Instagram limita el reproductor.</p>
          <div className="media-instagram-grid">
            {instagramReels.map((reel, index) => (
              <article className="media-post media-post--instagram" key={reel.id}>
                <div className="media-post__topline"><span>REEL {String(index + 1).padStart(2, "0")}</span><span>INSTAGRAM</span></div>
                <a className="media-post__title" href={`https://www.instagram.com/reel/${reel.id}/`} target="_blank" rel="noreferrer">{reel.title}</a>
                <MediaEmbed
                  frameClassName="media-post__frame media-post__frame--instagram"
                  statusLabel={`Reel ${index + 1} de RuitzoLIVE en Instagram`}
                  fallbackHref={`https://www.instagram.com/reel/${reel.id}/`}
                  fallbackLabel={`Abrir Reel ${index + 1} de RuitzoLIVE`}
                  src={`https://www.instagram.com/reel/${reel.id}/embed/captioned/`}
                  title={`Reel ${index + 1} de RuitzoLIVE en Instagram`}
                  loading="lazy"
                />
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
          <p className="media-platform__intro">Seis videos de TikTok aportados por RuitzoLIVE y resueltos a sus URLs canónicas. Cada publicación mantiene su reproductor, título público y enlace directo de recuperación.</p>
          <div className="media-tiktok-grid">
            {tiktokVideos.map((video, index) => (
              <article className="media-post media-post--tiktok" key={video.id}>
                <div className="media-post__topline"><span>TIKTOK {String(index + 1).padStart(2, "0")}</span><span>TIKTOK</span></div>
                <a className="media-post__title" href={`https://www.tiktok.com/@ruitzolive/video/${video.id}`} target="_blank" rel="noreferrer">{video.title}</a>
                <MediaEmbed
                  frameClassName="media-post__frame media-post__frame--tiktok"
                  statusLabel={`TikTok ${index + 1} de RuitzoLIVE`}
                  fallbackHref={`https://www.tiktok.com/@ruitzolive/video/${video.id}`}
                  fallbackLabel={`Abrir TikTok ${index + 1} de RuitzoLIVE`}
                  src={`https://www.tiktok.com/embed/v2/${video.id}`}
                  title={`Reproductor de TikTok: TikTok ${index + 1} de RuitzoLIVE`}
                  loading="lazy"
                  allowFullScreen
                />
                <a className="media-post__action" href={`https://www.tiktok.com/@ruitzolive/video/${video.id}`} target="_blank" rel="noreferrer">Ver TikTok <ExternalLink size={15} /></a>
              </article>
            ))}
          </div>
        </section>

        <section className="media-platform media-platform--youtube" aria-labelledby="youtube-title">
          <div className="media-platform__heading">
            <div>
              <p className="section-kicker"><Youtube size={15} /> Plataforma 03</p>
              <h2 id="youtube-title">YouTube <em>archivo</em></h2>
            </div>
            <a className="media-platform__profile" href="https://www.youtube.com/@ruitzolive" target="_blank" rel="noreferrer">Ver canal <ArrowUpRight size={16} /></a>
          </div>
          <p className="media-platform__intro">29 publicaciones reproducibles verificadas desde las pestañas públicas de videos y Shorts del canal. Cada tarjeta muestra el título original y conserva un enlace directo como alternativa si YouTube limita su reproducción incrustada.</p>

          <div className="media-subsection">
            <div className="media-subsection__heading"><h3>Videos</h3><span>{youtubeLongForm.length} publicados</span></div>
            <div className="media-youtube-grid">
              {youtubeLongForm.map((video, index) => (
                <article className="media-post media-post--youtube" key={video.id}>
                  <div className="media-post__topline"><span>VIDEO {String(index + 1).padStart(2, "0")}</span><span>YOUTUBE</span></div>
                  <a className="media-post__title" href={videoHref(video.id)} target="_blank" rel="noreferrer">{video.title}</a>
                  <MediaEmbed
                    frameClassName="media-post__frame media-post__frame--video"
                    statusLabel={`video ${index + 1} de RuitzoLIVE en YouTube`}
                    fallbackHref={videoHref(video.id)}
                    fallbackLabel={`Abrir video ${index + 1} de RuitzoLIVE`}
                    src={`https://www.youtube-nocookie.com/embed/${video.id}`}
                    title={`Reproductor de YouTube: video ${index + 1} de RuitzoLIVE`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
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
                  <a className="media-post__title" href={shortHref(short.id)} target="_blank" rel="noreferrer">{short.title}</a>
                  <MediaEmbed
                    frameClassName="media-post__frame media-post__frame--short"
                    statusLabel={`Short ${index + 1} de RuitzoLIVE en YouTube`}
                    fallbackHref={shortHref(short.id)}
                    fallbackLabel={`Abrir Short ${index + 1} de RuitzoLIVE`}
                    src={`https://www.youtube-nocookie.com/embed/${short.id}`}
                    title={`Reproductor de YouTube: Short ${index + 1} de RuitzoLIVE`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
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

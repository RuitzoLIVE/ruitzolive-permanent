import React, { useEffect, useState } from "react";
import SiteFooter from "@/components/SiteFooter";
import OfficialBrandIcon, { type OfficialBrand } from "@/components/OfficialBrandIcon";
import { ArrowLeft, ArrowUpRight, ExternalLink, Play, RefreshCw } from "lucide-react";

type YouTubePublication = {
  id: string;
  format: "Video" | "Short";
  title: string;
};

type SocialPublication = {
  id: string;
  title: string;
  publishedAt: string;
  publishedLabel: string;
};

export const instagramReels: readonly SocialPublication[] = [
  { id: "DYYvbrwh8A6", title: "Brayan asi bn edgy 👀 · clip de @brayanthecrack_", publishedAt: "2026-05-16", publishedLabel: "16 MAY" },
  { id: "DUUdb1zDDsj", title: "Clip de Twitch · @brayanthecrack_", publishedAt: "2026-02-04", publishedLabel: "04 FEB" },
  { id: "DUCy2jWjYiK", title: "Clip aleatorio de Twitch · @brayanthecrack_", publishedAt: "2026-01-27", publishedLabel: "27 ENE" },
  { id: "DTjuBScDOjl", title: "Clip de Twitch y Roblox · @brayanthecrack_", publishedAt: "2026-01-16", publishedLabel: "16 ENE" },
  { id: "DSeNJPXjCa8", title: "Clip aleatorio de Twitch · streamer", publishedAt: "2025-12-19", publishedLabel: "19 DIC 2025" },
  { id: "DRtQG2ojCiN", title: "Clip aleatorio de Twitch · @brayanthecrack_", publishedAt: "2025-11-30", publishedLabel: "30 NOV 2025" },
  { id: "DJXYrRUyP8B", title: "CRINGE 100% REAL · clip de @fapparamoar", publishedAt: "2025-05-07", publishedLabel: "07 MAY 2025" },
];

export const tiktokVideos: readonly SocialPublication[] = [
  { id: "7444388130368539960", title: "@fapparaclips · #fapparamoar en Twitch | LoCritica", publishedAt: "2024-12-04", publishedLabel: "04 DIC 2024" },
  { id: "7392134105590238469", title: "nose que acabo de hacer · #CapCut #fernanfloo #edit", publishedAt: "2024-07-16", publishedLabel: "16 JUL 2024" },
  { id: "7361543173832969480", title: "#CapCut #ytph_tiktok · Lo más Random que hice xd", publishedAt: "2024-04-24", publishedLabel: "24 ABR 2024" },
  { id: "7333768692838239493", title: "De verdad Paren con esto 😭 xdd #geometrydash #lobotomy", publishedAt: "2024-02-10", publishedLabel: "10 FEB 2024" },
  { id: "7319322287772126469", title: "GD LV de los momos #geometrydashlevelmeme", publishedAt: "2024-01-02", publishedLabel: "02 ENE 2024" },
  { id: "7261438867302108421", title: "Fernanflolf pierde la compostura #ytph #fyp #fernanfloo", publishedAt: "2023-07-30", publishedLabel: "30 JUL 2023" },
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
const tiktokEmbedHref = (videoId: string) => `https://www.tiktok.com/player/v1/${videoId}?description=1&music_info=1&rel=0`;
const newestFirst = <T extends SocialPublication>(publications: readonly T[]) => [...publications].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
const orderedInstagramReels = newestFirst(instagramReels);
const orderedTikTokVideos = newestFirst(tiktokVideos);
const directInstagramReelThumbnail = "/manus-storage/ruitzolive-reel-DJXYrRUyP8B-cover_d31f71b9.jpg";

type MediaEmbedProps = React.ComponentPropsWithoutRef<"iframe"> & {
  frameClassName: string;
  statusLabel: string;
  brand: OfficialBrand;
  fallbackHref?: string;
  fallbackLabel?: string;
};

export const EMBED_TIMEOUT_MS = 12_000;
export const EMBED_MAX_RETRIES = 2;

function reportEmbedTimeout(brand: OfficialBrand, attempt: number) {
  if (typeof window === "undefined") return;

  // Evento local y sin identificadores: permite instrumentar métricas sin
  // enviar URLs, cookies, IDs de usuario ni contenido del proveedor.
  window.dispatchEvent(new CustomEvent("ruitzolive:embed-timeout", {
    detail: { provider: brand, durationMs: EMBED_TIMEOUT_MS, attempt },
  }));
}

export function MediaEmbed({ frameClassName, statusLabel, brand, fallbackHref, fallbackLabel = "Abrir publicación original", onError, onLoad, ...iframeProps }: MediaEmbedProps) {
  const [state, setState] = useState<"loading" | "ready" | "timeout">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (state !== "loading") return;

    const timeoutId = window.setTimeout(() => {
      reportEmbedTimeout(brand, attempt);
      setState("timeout");
    }, EMBED_TIMEOUT_MS);
    return () => window.clearTimeout(timeoutId);
  }, [attempt, brand, state]);

  const handleLoad: React.ReactEventHandler<HTMLIFrameElement> = event => {
    setState("ready");
    onLoad?.(event);
  };

  const handleError: React.ReactEventHandler<HTMLIFrameElement> = event => {
    // Cross-origin iframe error events are not reliable: some browsers emit
    // them while the provider is still rendering the player. Keep the iframe
    // visible and let the timeout provide the honest recovery state instead.
    onError?.(event);
  };

  const handleRetry = () => {
    if (attempt >= EMBED_MAX_RETRIES) return;
    setState("loading");
    setAttempt(current => current + 1);
  };

  const hasRetriesRemaining = attempt < EMBED_MAX_RETRIES;
  const statusMessage = state === "ready"
    ? `${statusLabel} cargado.`
    : state === "timeout"
      ? `${statusLabel} está tardando demasiado en responder. Puedes reintentar o abrir el contenido original.`
      : `Cargando ${statusLabel}.`;

  const embedState = state === "timeout" ? "error" : state;

  return (
    <div className={`${frameClassName} media-post__frame--embed is-${embedState}`} data-embed-state={embedState} data-embed-provider={brand} data-embed-attempt={attempt + 1} aria-busy={state === "loading"}>
      <div className="media-embed-placeholder" aria-hidden={state === "ready"}>
        <span className="media-embed-placeholder__shimmer" />
        <span className="media-embed-placeholder__brand" aria-hidden="true"><OfficialBrandIcon brand={brand} size={24} /></span>
        <span className="media-embed-placeholder__eyebrow">Archivo multimedia</span>
        <span className="media-embed-placeholder__line" />
        <span className="media-embed-placeholder__line media-embed-placeholder__line--short" />
        <span className="media-embed-placeholder__label">{state === "timeout" ? "Contenido externo no disponible temporalmente" : "Cargando reproductor"}</span>
        {state === "timeout" ? <p className="media-embed-placeholder__message" role="alert">Este proveedor está tardando más de lo esperado. El sitio sigue funcionando.</p> : null}
        {state === "timeout" ? <div className="media-embed-placeholder__actions">
          {hasRetriesRemaining ? <button type="button" className="media-embed-placeholder__recovery media-embed-placeholder__recovery--button" onClick={handleRetry}><RefreshCw size={14} /> Reintentar ({EMBED_MAX_RETRIES - attempt})</button> : null}
          {fallbackHref ? <a className="media-embed-placeholder__recovery" href={fallbackHref} target="_blank" rel="noreferrer">{fallbackLabel} <ExternalLink size={14} /></a> : null}
        </div> : null}
      </div>
      <iframe key={attempt} {...iframeProps} onLoad={handleLoad} onError={handleError} />
      <span className="sr-only" role={state === "timeout" ? "alert" : "status"} aria-live="polite">{statusMessage}</span>
    </div>
  );
}

function InstagramDirectReel({ reel }: { reel: SocialPublication }) {
  const reelHref = `https://www.instagram.com/reel/${reel.id}/`;

  return (
    <div className="media-post__instagram-direct" aria-label={`Acceso directo al Reel de Instagram: ${reel.title}`}>
      <a className="media-post__instagram-direct__thumbnail" href={reelHref} target="_blank" rel="noreferrer" aria-label={`Abrir Reel en Instagram: ${reel.title}`}>
        <img src={directInstagramReelThumbnail} alt={`Miniatura del Reel: ${reel.title}`} loading="lazy" />
      </a>
      <div className="media-post__instagram-direct__mark" aria-hidden="true"><OfficialBrandIcon brand="Instagram" size={24} /></div>
      <p className="media-post__instagram-direct__eyebrow">Vista directa</p>
      <p className="media-post__instagram-direct__message">Este Reel se abre en Instagram para evitar que un control externo cubra el video.</p>
      <a className="media-post__instagram-direct__link" href={reelHref} target="_blank" rel="noreferrer">Ver Reel en Instagram <ExternalLink size={15} /></a>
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
            <p>Reels, TikToks y videos publicados por RuitzoLIVE, organizados por plataforma y de más reciente a más antiguo para consultar cada canal sin mezclar formatos.</p>
          </div>
          <a className="media-archive-hero__back" href="/"><ArrowLeft size={16} /> Volver al archivo</a>
        </section>

        <section className="media-platform media-platform--instagram" aria-labelledby="instagram-title">
          <div className="media-platform__heading">
            <div>
              <p className="section-kicker"><OfficialBrandIcon brand="Instagram" size={15} /> Plataforma 01</p>
              <h2 id="instagram-title">Instagram <em>Reels</em></h2>
            </div>
            <a className="media-platform__profile" href="https://www.instagram.com/ruitzolive/" target="_blank" rel="noreferrer">Ver perfil <ArrowUpRight size={16} /></a>
          </div>
          <p className="media-platform__intro">Siete Reels proporcionados por RuitzoLIVE, ordenados de más reciente a más antiguo. Cada tarjeta conserva un acceso directo a la publicación original si Instagram limita el reproductor.</p>
          <div className="media-instagram-grid">
            {orderedInstagramReels.map((reel, index) => (
              <article className="media-post media-post--instagram" key={reel.id}>
                <div className="media-post__topline"><time dateTime={reel.publishedAt}>{reel.publishedLabel}</time><span>INSTAGRAM</span></div>
                <a className="media-post__title" href={`https://www.instagram.com/reel/${reel.id}/`} target="_blank" rel="noreferrer">{reel.title}</a>
                {reel.id === "DJXYrRUyP8B" ? (
                  <InstagramDirectReel reel={reel} />
                ) : (
                  <MediaEmbed
                    frameClassName="media-post__frame media-post__frame--instagram"
                    statusLabel={`Reel ${index + 1} de RuitzoLIVE en Instagram`}
                    brand="Instagram"
                    fallbackHref={`https://www.instagram.com/reel/${reel.id}/`}
                    fallbackLabel={`Abrir Reel ${index + 1} de RuitzoLIVE`}
                    src={`https://www.instagram.com/reel/${reel.id}/embed/captioned/`}
                    title={`Reel ${index + 1} de RuitzoLIVE en Instagram`}
                    loading="lazy"
                  />
                )}
                <a className="media-post__action" href={`https://www.instagram.com/reel/${reel.id}/`} target="_blank" rel="noreferrer">Abrir reel <ExternalLink size={15} /></a>
              </article>
            ))}
          </div>
        </section>

        <section className="media-platform media-platform--tiktok" aria-labelledby="tiktok-title">
          <div className="media-platform__heading">
            <div>
              <p className="section-kicker"><OfficialBrandIcon brand="TikTok" size={15} /> Plataforma 02</p>
              <h2 id="tiktok-title">TikTok</h2>
            </div>
            <a className="media-platform__profile" href="https://www.tiktok.com/@ruitzolive" target="_blank" rel="noreferrer">Ver perfil <ArrowUpRight size={16} /></a>
          </div>
          <p className="media-platform__intro">Seis videos de TikTok aportados por RuitzoLIVE, resueltos a sus URLs canónicas y ordenados de más reciente a más antiguo. Cada publicación mantiene su reproductor, título público y enlace directo de recuperación.</p>
          <div className="media-tiktok-grid">
            {orderedTikTokVideos.map((video, index) => (
              <article className="media-post media-post--tiktok" key={video.id}>
                <div className="media-post__topline"><time dateTime={video.publishedAt}>{video.publishedLabel}</time><span>TIKTOK</span></div>
                <a className="media-post__title" href={`https://www.tiktok.com/@ruitzolive/video/${video.id}`} target="_blank" rel="noreferrer">{video.title}</a>
                <MediaEmbed
                  frameClassName="media-post__frame media-post__frame--tiktok"
                  statusLabel={`TikTok ${index + 1} de RuitzoLIVE`}
                  brand="TikTok"
                  fallbackHref={`https://www.tiktok.com/@ruitzolive/video/${video.id}`}
                  fallbackLabel={`Abrir TikTok ${index + 1} de RuitzoLIVE`}
                  src={tiktokEmbedHref(video.id)}
                  title={`Reproductor de TikTok: TikTok ${index + 1} de RuitzoLIVE`}
                  loading="lazy"
                  allow="fullscreen"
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
              <p className="section-kicker"><OfficialBrandIcon brand="YouTube" size={15} /> Plataforma 03</p>
              <h2 id="youtube-title">YouTube <em>archivo</em></h2>
            </div>
            <a className="media-platform__profile" href="https://www.youtube.com/@ruitzolive" target="_blank" rel="noreferrer">Ver canal <ArrowUpRight size={16} /></a>
          </div>
          <p className="media-platform__intro">29 publicaciones reproducibles verificadas desde las pestañas públicas de videos y Shorts del canal. Cada bloque conserva el orden «Latest» de YouTube, de más reciente a más antiguo; cada tarjeta muestra el título original y un enlace directo si YouTube limita la reproducción incrustada.</p>

          <div className="media-subsection">
            <div className="media-subsection__heading"><h3>Videos</h3><span>{youtubeLongForm.length} · más recientes primero</span></div>
            <div className="media-youtube-grid">
              {youtubeLongForm.map((video, index) => (
                <article className="media-post media-post--youtube" key={video.id}>
                  <div className="media-post__topline"><span>VIDEO {String(index + 1).padStart(2, "0")}</span><span>YOUTUBE</span></div>
                  <a className="media-post__title" href={videoHref(video.id)} target="_blank" rel="noreferrer">{video.title}</a>
                  <MediaEmbed
                    frameClassName="media-post__frame media-post__frame--video"
                    statusLabel={`video ${index + 1} de RuitzoLIVE en YouTube`}
                    brand="YouTube"
                    fallbackHref={videoHref(video.id)}
                    fallbackLabel={`Abrir video ${index + 1} de RuitzoLIVE`}
                    src={`https://www.youtube.com/embed/${video.id}?rel=0&modestbranding=1`}
                    title={`Reproductor de YouTube: video ${index + 1} de RuitzoLIVE`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="origin"
                  />
                  <a className="media-post__action" href={videoHref(video.id)} target="_blank" rel="noreferrer">Ver video <ExternalLink size={15} /></a>
                </article>
              ))}
            </div>
          </div>

          <div className="media-subsection">
            <div className="media-subsection__heading"><h3>Shorts</h3><span>{youtubeShorts.length} · más recientes primero</span></div>
            <div className="media-shorts-grid">
              {youtubeShorts.map((short, index) => (
                <article className="media-post media-post--short" key={short.id}>
                  <div className="media-post__topline"><span>SHORT {String(index + 1).padStart(2, "0")}</span><span>YOUTUBE</span></div>
                  <a className="media-post__title" href={shortHref(short.id)} target="_blank" rel="noreferrer">{short.title}</a>
                  <MediaEmbed
                    frameClassName="media-post__frame media-post__frame--short"
                    statusLabel={`Short ${index + 1} de RuitzoLIVE en YouTube`}
                    brand="YouTube"
                    fallbackHref={shortHref(short.id)}
                    fallbackLabel={`Abrir Short ${index + 1} de RuitzoLIVE`}
                    src={`https://www.youtube.com/embed/${short.id}?rel=0&modestbranding=1`}
                    title={`Reproductor de YouTube: Short ${index + 1} de RuitzoLIVE`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="origin"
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

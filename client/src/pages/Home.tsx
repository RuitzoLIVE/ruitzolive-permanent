/* Style direction: Archivo Op-art — magazine layout, ink cards, acid-lime registration marks, social rail. */
import React, { useEffect, useMemo, useState } from "react";
import SiteFooter from "@/components/SiteFooter";
import {
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Filter,
  Instagram,
  Menu,
  Search,
  Share2,
  Sparkles,
  X,
  Youtube,
} from "lucide-react";

const asset = {
  hero: "/manus-storage/ruitzolive-hero-editorial_9219b7f8.png",
  texture: "/manus-storage/ruitzolive-card-texture_3a122d95.png",
  mark: "/manus-storage/ruitzolive-mark_df40bd4d.png",
};

export const primaryNavLinks = [
  { label: "Archivo", href: "#archivo" },
  { label: "Sobre Ruitzo", href: "#sobre" },
  { label: "Media", href: "/media" },
  { label: "Listening", href: "/ruitzolistening" },
  { label: "Redes", href: "/redes" },
  { label: "Estado", href: "/estado" },
] as const;

export const authLegalLinks = [
  { label: "Condiciones del Servicio", href: "/terminos-de-servicio" },
  { label: "Política de Privacidad", href: "/politica-de-privacidad" },
] as const;

const socialLinks = [
  { label: "YouTube", href: "https://youtube.com/channel/UCKSRe8PvUZ0Q4zbV-CgrExQ", icon: Youtube },
  { label: "Instagram", href: "https://instagram.com/ruitzolive", icon: Instagram },
  { label: "Discord", href: "https://discord.gg/NcMvcN3j9T", icon: Share2 },
  { label: "Patreon", href: "https://www.patreon.com/RuitzoLIVE", icon: Sparkles },
  { label: "DeviantArt", href: "https://www.deviantart.com/ruitzotv", icon: ExternalLink },
  { label: "Spotify", href: "https://open.spotify.com/user/dlf3vrcxkqrlue59wqhw3hp4e", icon: ExternalLink },
];

const posts = [
  {
    date: "29 MAR 2026",
    title: ":v",
    kicker: "Foto de perfil",
    tags: ["Instagram", "Post", "Ruitzo"],
    excerpt: "Una nueva foto, una nueva era y probablemente otra decisión cuestionable para el archivo.",
    href: "https://ruitzolive.blogspot.com/2026/03/NuevoFotodePerfildeIG.html",
    embed: "https://www.instagram.com/p/DWfVbW7jENC/",
    tone: "paper",
    crop: "left top",
  },
  {
    date: "03 FEB 2026",
    title: "Brayan Fuera de Contexto",
    kicker: "Clip de Instagram",
    tags: ["Clips", "Instagram Reels", "Videos Random"],
    excerpt: "Contexto: ninguno. Energía: demasiada. El tipo de clip que merece vivir fuera del timeline.",
    href: "https://ruitzolive.blogspot.com/2026/02/brayan-fuera-de-contexto.html",
    embed: "https://www.instagram.com/reel/DUUdb1zDDsj/",
    tone: "ink",
    crop: "center top",
  },
  {
    date: "17 JAN 2026",
    title: "GRANDOTEEEEEEEEE",
    kicker: "Archivo de clips",
    tags: ["Random", "Videos Random"],
    excerpt: "El clásico momento que empieza como una publicación normal y termina pidiendo subtítulos.",
    href: "https://ruitzolive.blogspot.com/2026/01/grandoteeeeeeeee.html",
    embed: "https://www.youtube.com/watch?v=E5NUq8MK4Ck",
    tone: "paper",
    crop: "right center",
  },
  {
    date: "20 DIC 2025",
    title: "El Video Perdido de Brayan 2001",
    kicker: "Lost media",
    tags: ["Lost Media", "Random", "YouTube"],
    excerpt: "Un rastro encontrado entre enlaces viejos, memoria borrosa y ganas de investigar demasiado.",
    href: "https://ruitzolive.blogspot.com/2025/12/el-video-perdido-de-brayan-2001.html",
    embed: "https://www.youtube.com/watch?v=E5NUq8MK4Ck",
    tone: "ink",
    crop: "left bottom",
  },
  {
    date: "30 NOV 2025",
    title: "Nueva Foto De Perfil",
    kicker: "Redes y rarezas",
    tags: ["Facebook", "Instagram", "Twitch"],
    excerpt: "Un pequeño cambio visual que abre la puerta a otra tanda de clips difíciles de explicar.",
    href: "https://ruitzolive.blogspot.com/2025/11/nueva-foto-de-perfil.html",
    embed: "https://www.instagram.com/p/DQwVbW7jENC/",
    tone: "paper",
    crop: "right bottom",
  },
];

const tags = ["Todos", ...Array.from(new Set(posts.flatMap((post) => post.tags)))];

function PostCard({ post, index }: { post: (typeof posts)[number]; index: number }) {
  const [shared, setShared] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: post.title, url: post.href });
      else await navigator.clipboard.writeText(post.href);
      setShared(true);
      window.setTimeout(() => setShared(false), 1600);
    } catch {
      setShared(false);
    }
  };

  return (
    <article className={`post-card post-card--${post.tone}`} style={{ "--delay": `${index * 60}ms` } as React.CSSProperties}>
      <div className="post-card__topline">
        <span className="post-card__index">0{index + 1}</span>
        <span className="post-card__date">{post.date}</span>
        <span className="post-card__kicker">{post.kicker}</span>
      </div>
      <div className="post-card__body">
        <div className="post-card__copy">
          <div className="post-card__eyebrow"><span className="register-dot" /> EN EL ARCHIVO</div>
          <h2>{post.title}</h2>
          <p>{post.excerpt}</p>
          <div className="tag-row">
            {post.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}
          </div>
        </div>
        <div className="post-card__media" style={{ backgroundImage: `url(${asset.texture})`, backgroundPosition: post.crop }}>
          <div className="media-tape">ARCHIVE CUT</div><div className="media-stamp">RZ / {String(index + 1).padStart(2, "0")}</div>
          <div className="media-play">PLAY <ArrowUpRight size={15} /></div>
        </div>
      </div>
      <div className="post-card__footer">
        <a href={post.href} target="_blank" rel="noreferrer">Ver publicación <ArrowUpRight size={15} /></a>
        <button type="button" onClick={share} aria-label={`Compartir ${post.title}`}>
          {shared ? <Check size={15} /> : <Copy size={15} />} {shared ? "Copiado" : "Compartir"}
        </button>
      </div>
    </article>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("Todos");
  const [menuOpen, setMenuOpen] = useState(false);
  const [socialLoading, setSocialLoading] = useState<"google" | "discord" | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const auth = params.get("auth");
    const authError = params.get("authError");
    if (auth === "google") setAuthNotice("Sesión iniciada con Google.");
    if (auth === "discord") setAuthNotice("Sesión iniciada con Discord.");
    if (authError) {
      const provider = authError.startsWith("discord_") ? "Discord" : "Google";
      setAuthNotice(authError.endsWith("access_denied") ? `Cancelaste el acceso con ${provider}.` : `No se pudo completar el acceso con ${provider}. Inténtalo de nuevo.`);
    }
    if (auth || authError) window.history.replaceState({}, "", window.location.pathname + window.location.hash);
  }, []);
  const startSocialLogin = (provider: "google" | "discord", event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (socialLoading) return;
    setSocialLoading(provider);
    window.location.assign(`/api/auth/${provider}/start`);
  };
  const visiblePosts = useMemo(() => posts.filter((post) => {
    const matchesTag = activeTag === "Todos" || post.tags.includes(activeTag);
    const haystack = `${post.title} ${post.excerpt} ${post.tags.join(" ")}`.toLowerCase();
    return matchesTag && haystack.includes(query.toLowerCase());
  }), [activeTag, query]);

  return (
    <div className="site-shell">
      <a className="skip-link" href="#archivo">Saltar al archivo</a>
      {authNotice && <div className="auth-notice" role="status">{authNotice}<button type="button" onClick={() => setAuthNotice(null)} aria-label="Cerrar aviso">×</button></div>}
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / ARCHIVO 001</span><span>VARIEDAD Y REELS / DESDE INTERNET</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio">
            <img src={asset.mark} alt="" className="brand__mark" />
            <span>Ruitzo<span>LIVE</span></span>
          </a>
          <button className="menu-toggle" type="button" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Menu size={20} /> Menú</button>
          <nav className={`masthead__nav ${menuOpen ? "is-open" : ""}`} aria-label="Navegación principal">
            {primaryNavLinks.map(({ label, href }) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
            <a className={`masthead__google masthead__google--mobile ${socialLoading === "google" ? "is-loading" : ""}`} href="/api/auth/google/start" onClick={(event) => { setMenuOpen(false); startSocialLogin("google", event); }} aria-disabled={socialLoading === "google"}>{socialLoading === "google" ? "Conectando..." : "Entrar con Google"}</a>
            <a className={`masthead__google masthead__google--mobile ${socialLoading === "discord" ? "is-loading" : ""}`} href="/api/auth/discord/start" onClick={(event) => { setMenuOpen(false); startSocialLogin("discord", event); }} aria-disabled={socialLoading === "discord"}>{socialLoading === "discord" ? "Conectando..." : "Entrar con Discord"}</a>
            <div className="auth-legal-links auth-legal-links--mobile"><span>Al iniciar sesión aceptas consultar:</span>{authLegalLinks.map(({ label, href }) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}</div>
          </nav>
          <div className="masthead__social-desktop"><a className={`masthead__google ${socialLoading === "google" ? "is-loading" : ""}`} href="/api/auth/google/start" onClick={(event) => startSocialLogin("google", event)} aria-disabled={socialLoading === "google"}>{socialLoading === "google" ? "Conectando..." : "Google"}</a><a className={`masthead__google masthead__discord ${socialLoading === "discord" ? "is-loading" : ""}`} href="/api/auth/discord/start" onClick={(event) => startSocialLogin("discord", event)} aria-disabled={socialLoading === "discord"}>{socialLoading === "discord" ? "Conectando..." : "Discord"}</a><div className="auth-legal-links"><span>Antes de iniciar sesión:</span>{authLegalLinks.map(({ label, href }) => <a key={href} href={href}>{label.replace(" del Servicio", "").replace("Política de ", "")}</a>)}</div></div>
          <a className="masthead__cta" href="https://youtube.com/channel/UCKSRe8PvUZ0Q4zbV-CgrExQ" target="_blank" rel="noreferrer">Ver canal <ArrowUpRight size={16} /></a>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__image" style={{ backgroundImage: `url(${asset.hero})` }} aria-hidden="true" />
          <div className="hero__content">
            <p className="section-kicker"><span className="register-dot" /> ARCHIVO VIVO / 2026</p>
            <h1 id="hero-title">Cosas que<br /><em>sobreviven</em><br />al timeline.</h1>
            <p className="hero__dek">Clips, reels, videos random y hallazgos de internet archivados por Ruitzo. Entra bajo tu propio riesgo.</p>
            <a className="button button--lime" href="#archivo">Explorar el archivo <ArrowUpRight size={18} /></a>
          </div>
          <div className="hero__aside"><span>NO CONTEXTO</span><span>NO PROMESAS</span><span>SOLO CLIPS</span></div>
        </section>

        <section className="intro-strip" id="sobre">
          <div className="intro-strip__label">01 / MANIFIESTO</div>
          <p>Un lugar para guardar lo que el algoritmo quiso esconder: momentos fuera de contexto, videos perdidos y pequeñas pruebas de que internet sigue siendo raro.</p>
          <div className="intro-strip__mark">RZ<span>✳</span></div>
        </section>

        <div className="content-layout" id="archivo">
          <aside className="social-rail" id="social">
            <div className="social-rail__heading"><span>02</span><strong>MEDIA</strong><span className="social-rail__line" /></div>
            <p>El próximo cajón del archivo: reels, videos, clips y VODs en construcción.</p>
            <div className="social-links">
              <a href="/media"><Sparkles size={16} /> Próximamente <ArrowUpRight size={13} /></a>
              <a href="/ruitzolistening"><Sparkles size={16} /> Lo que escucha <ArrowUpRight size={13} /></a>
            </div>
            <div className="rail-note">El archivo crece por capas. Esta puerta abre pronto.</div>
          </aside>

          <section className="feed" aria-labelledby="feed-title">
            <div className="feed__header">
              <div><p className="section-kicker"><span className="register-dot" /> RUITZO / ENTRADAS</p><h2 id="feed-title">El archivo reciente</h2></div>
              <div className="feed__count">{String(visiblePosts.length).padStart(2, "0")} piezas</div>
            </div>
            <div className="feed__tools">
              <label className="search-box"><Search size={17} /><span className="sr-only">Buscar en el archivo</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar clips, tags..." /></label>
              <div className="tag-filter"><Filter size={15} /> <select value={activeTag} onChange={(event) => setActiveTag(event.target.value)} aria-label="Filtrar por etiqueta">{tags.map((tag) => <option key={tag}>{tag}</option>)}</select></div>
              {query && <button className="clear-search" type="button" onClick={() => setQuery("")}><X size={15} /> Limpiar</button>}
            </div>
            <div className="post-list">
              {visiblePosts.length > 0 ? visiblePosts.map((post, index) => <PostCard key={post.title} post={post} index={index} />) : <div className="empty-state"><Sparkles size={24} /><h3>No encontramos ese rastro.</h3><p>Prueba con otra palabra o vuelve a ver todo el archivo.</p></div>}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter
        description="Hecho con demasiadas pestañas abiertas y cero contexto."
        backHref="#top"
        backLabel="Volver arriba ↑"
      />
    </div>
  );
}

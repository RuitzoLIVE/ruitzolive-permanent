/* Style direction: Archivo Op-art — magazine layout, ink cards, acid-lime registration marks, social rail. */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import SiteFooter from "@/components/SiteFooter";
import BrandMark from "@/components/BrandMark";
import OfficialBrandIcon, { type OfficialBrand } from "@/components/OfficialBrandIcon";
import AppearancePanel from "@/components/AppearancePanel";
import AvatarWithDecoration from "@/components/AvatarWithDecoration";
import {
  ArrowUpRight,
  BellDot,
  Check,
  Copy,
  ExternalLink,
  Filter,
  Menu,
  Search,
  Sparkles,
  X,
  UserRound,
} from "lucide-react";

export { authLegalLinks } from "@/lib/authLinks";

const asset = {
  hero: "/manus-storage/ruitzolive-hero-editorial_9219b7f8.png",
  texture: "/manus-storage/ruitzolive-card-texture_3a122d95.png",
};

export const primaryNavLinks = [
  { label: "Archivo", href: "#archivo" },
  { label: "Sobre Ruitzo", href: "/acercaderuitzo" },
  { label: "Blog", href: "/blog" },
  { label: "Media", href: "/media" },
  { label: "Listening", href: "/ruitzolistening" },
  { label: "Playlists", href: "/playlistbyruitzomusic" },
  { label: "Redes", href: "/redes" },
  { label: "Comunidad", href: "/comunidad" },
  { label: "Estado", href: "/estado" },
] as const;

export const socialLinks = [
  { label: "YouTube", href: "https://youtube.com/channel/UCKSRe8PvUZ0Q4zbV-CgrExQ", brand: "YouTube" as OfficialBrand },
  { label: "Instagram", href: "https://instagram.com/ruitzolive", brand: "Instagram" as OfficialBrand },
  { label: "Discord", href: "https://discord.gg/NcMvcN3j9T", brand: "Discord" as OfficialBrand },
  { label: "Spotify", href: "https://open.spotify.com/user/dlf3vrcxkqrlue59wqhw3hp4e", brand: "Spotify" as OfficialBrand },
];

const posts = [
  {
    date: "29 MAR 2026",
    datePublished: "2026-03-29",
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
    datePublished: "2026-02-03",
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
    datePublished: "2026-01-17",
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
    datePublished: "2025-12-20",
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
    datePublished: "2025-11-30",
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

const SITE_ORIGIN = "https://ruitzolive-3udqnblu.manus.space";

export const homeStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: "RuitzoLIVE",
      description: "Archivo de clips, reels, videos y hallazgos de internet.",
      inLanguage: "es-MX",
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_ORIGIN}/#articulos-recientes`,
      name: "Artículos recientes de RuitzoLIVE",
      numberOfItems: posts.length,
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "BlogPosting",
          "@id": `${post.href}#article`,
          url: post.href,
          headline: post.title,
          description: post.excerpt,
          datePublished: post.datePublished,
          dateModified: post.datePublished,
          author: { "@type": "Person", name: "Ruitzo" },
          publisher: { "@type": "Organization", name: "RuitzoLIVE" },
          articleSection: post.kicker,
          keywords: post.tags.join(", "),
          isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        },
      })),
    },
  ],
} as const;

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

const tags = ["Todos", ...Array.from(new Set(posts.flatMap((post) => post.tags)))];

function NotificationsPanel({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return <aside className="notifications-panel" id="content-notifications" role="dialog" aria-modal="false" aria-labelledby="notifications-title">
    <div className="notifications-panel__header">
      <div><span className="notifications-panel__eyebrow">ACTIVIDAD DE LA COMUNIDAD</span><strong id="notifications-title">Notificaciones</strong></div>
      <button className="notifications-panel__close focus-ring" type="button" onClick={onClose} aria-label="Cerrar notificaciones">×</button>
    </div>
    <div className="notifications-panel__message"><span className="notifications-panel__dot" aria-hidden="true" /><div><strong>Respuestas y menciones</strong><small>Consulta tus avisos de Comunidad en el centro completo.</small></div></div>
    <Link className="notifications-panel__center focus-ring" href="/notificaciones" onClick={onClose}>Abrir centro de notificaciones <ArrowUpRight size={14} /></Link>
  </aside>;
}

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
          <h3>{post.title}</h3>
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notificationsOpen) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && !notificationsContainerRef.current?.contains(target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [notificationsOpen]);
  const [activeTag, setActiveTag] = useState("Todos");
  const [query, setQuery] = useState("");
  const readSessionProfile = () => {
    if (typeof window === "undefined") return null;
    const stored = window.sessionStorage.getItem("ruitzolive-profile-toggle");
    if (!stored) return null;
    try { return JSON.parse(stored) as { avatarUrl?: string; avatarDecorationUrl?: string; signedIn?: boolean }; } catch { return null; }
  };
  const [sessionProfile, setSessionProfile] = useState(readSessionProfile);
  useEffect(() => {
    const syncProfileToggle = () => setSessionProfile(readSessionProfile());
    window.addEventListener("ruitzolive-profile-updated", syncProfileToggle);
    return () => window.removeEventListener("ruitzolive-profile-updated", syncProfileToggle);
  }, []);
  const visiblePosts = useMemo(() => posts.filter((post) => {
    const matchesTag = activeTag === "Todos" || post.tags.includes(activeTag);
    const haystack = `${post.title} ${post.excerpt} ${post.tags.join(" ")}`.toLowerCase();
    return matchesTag && haystack.includes(query.toLowerCase());
  }), [activeTag, query]);

  return (
    <div className="site-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeStructuredData) }} />
      <a className="skip-link" href="#archivo">Saltar al archivo</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / ARCHIVO 001</span><span>VARIEDAD Y REELS / DESDE INTERNET</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio">
            <BrandMark />
            <span>Ruitzo<span>LIVE</span></span>
          </a>
          <button className="menu-toggle" type="button" aria-expanded={menuOpen} onClick={() => { setMenuOpen(open => !open); setNotificationsOpen(false); }}><Menu size={20} /> Menú</button>
          {sessionProfile?.signedIn && <div className="masthead__notifications" ref={notificationsContainerRef}><button className="notifications-toggle focus-ring" type="button" aria-label="Abrir centro de notificaciones" aria-controls="content-notifications" aria-expanded={notificationsOpen} aria-haspopup="dialog" onClick={() => { setNotificationsOpen(open => !open); setMenuOpen(false); }}><BellDot size={19} aria-hidden="true" /></button>{notificationsOpen && <NotificationsPanel onClose={() => setNotificationsOpen(false)} />}</div>}
          <Link className="profile-toggle focus-ring" href={sessionProfile?.signedIn ? "/cuenta" : "/login"} aria-label={sessionProfile?.signedIn ? "Abrir tu cuenta" : "Abrir inicio de sesión"}>{sessionProfile?.avatarUrl ? <AvatarWithDecoration className="profile-toggle__avatar" avatarUrl={sessionProfile.avatarUrl} decorationUrl={sessionProfile.avatarDecorationUrl} /> : <UserRound size={19} aria-hidden="true" />}</Link>
          <nav className={`masthead__nav ${menuOpen ? "is-open" : ""}`} aria-label="Navegación principal">
            {primaryNavLinks.map(({ label, href }) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
            <div className="masthead__appearance-entry"><AppearancePanel /></div>
          </nav>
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

        <div className="content-layout" id="archivo">
          <aside className="social-rail" id="social" aria-labelledby="media-rail-title">
            <div className="social-rail__heading"><span>02</span><h2 id="media-rail-title">MEDIA</h2><span className="social-rail__line" /></div>
            <p>Reels, TikToks y videos recientes, organizados por plataforma para encontrarlos sin perder el hilo.</p>
            <div className="social-links">
              <a href="/media"><Sparkles size={16} /> Ver media <ArrowUpRight size={13} /></a>
              <a href="/ruitzolistening"><Sparkles size={16} /> Lo que escucha <ArrowUpRight size={13} /></a>
            </div>
            <div className="rail-note">El archivo crece por capas. Explora lo último de cada plataforma.</div>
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

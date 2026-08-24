import React from "react";
import { ExternalLink, Radio, Users } from "lucide-react";
import { siBluesky, siFacebook, siInstagram, siTiktok, siTwitch, siYoutube } from "simple-icons";

export const socialPlatforms = ["Instagram", "TikTok", "Facebook", "Bluesky", "YouTube", "Twitch"] as const;
export type SocialPlatform = (typeof socialPlatforms)[number];

export const socialCounterBrandIcons = {
  Instagram: siInstagram,
  TikTok: siTiktok,
  Facebook: siFacebook,
  Bluesky: siBluesky,
  YouTube: siYoutube,
  Twitch: siTwitch,
} as const;

export type SocialCounter = {
  platform: SocialPlatform;
  metric: string;
  profile: string;
  embedUrl?: string;
  embedHeight?: number;
  sourceUrl: string;
  accent: string;
};

function BrandIcon({ platform }: { platform: SocialPlatform }) {
  const icon = socialCounterBrandIcons[platform];
  const usesMonochromeContrast = icon.hex === "000000";

  return (
    <span
      className="counter-card__platform-icon"
      aria-hidden="true"
      style={usesMonochromeContrast ? undefined : { color: `#${icon.hex}` }}
    >
      <svg viewBox="0 0 24 24" focusable="false">
        <path d={icon.path} />
      </svg>
    </span>
  );
}

export const socialCounters: SocialCounter[] = [
  {
    platform: "Instagram",
    metric: "Seguidores",
    profile: "@ruitzolive",
    embedUrl: "https://livecounts.nl/instagram-realtime/embed/?u=ruitzolive",
    sourceUrl: "https://livecounts.nl/instagram-realtime/?u=ruitzolive",
    accent: "counter-card--instagram",
  },
  {
    platform: "TikTok",
    metric: "Seguidores",
    profile: "@ruitzolive",
    embedUrl: "https://livecounts.io/embed/tiktok-live-follower-counter/ruitzolive",
    embedHeight: 80,
    sourceUrl: "https://livecounts.io/tiktok-live-follower-counter/ruitzolive",
    accent: "counter-card--tiktok",
  },
  {
    platform: "Facebook",
    metric: "Seguidores",
    profile: "RuitzoLIVE",
    embedUrl: "https://livecounts.nl/facebook-realtime/embed/?u=RuitzoLIVE",
    sourceUrl: "https://livecounts.nl/facebook-realtime/?u=RuitzoLIVE",
    accent: "counter-card--facebook",
  },
  {
    platform: "Bluesky",
    metric: "Seguidores",
    profile: "ruitzolive.bsky.social",
    embedUrl: "https://livecounts.nl/bsky-realtime/embed/?c=ruitzolive.bsky.social",
    embedHeight: 80,
    sourceUrl: "https://livecounts.nl/bsky-realtime/?c=ruitzolive.bsky.social",
    accent: "counter-card--bluesky",
  },
  {
    platform: "YouTube",
    metric: "Suscriptores",
    profile: "Ruitzo",
    embedUrl: "https://livecounts.io/embed/youtube-live-subscriber-counter/UCKSRe8PvUZ0Q4zbV-CgrExQ",
    embedHeight: 80,
    sourceUrl: "https://livecounts.io/youtube-live-subscriber-counter/UCKSRe8PvUZ0Q4zbV-CgrExQ",
    accent: "counter-card--youtube",
  },
  {
    platform: "Twitch",
    metric: "Seguidores",
    profile: "RuitzoLIVE",
    embedUrl: "https://livecounts.io/embed/twitch-live-follower-counter/ruitzolive",
    embedHeight: 80,
    sourceUrl: "https://livecounts.io/twitch-live-follower-counter/ruitzolive",
    accent: "counter-card--twitch",
  },
];

function CounterEmbed({ counter }: { counter: SocialCounter }) {
  return (
    <div className={`counter-card__embed-shell${counter.embedUrl ? "" : " counter-card__embed-shell--unavailable"}`}>
      <div className="counter-card__embed-label" aria-hidden="true">
        <span>{counter.embedUrl ? "Lectura externa" : "Verificación"}</span>
        <span>{counter.embedUrl ? "Livecounts" : "Sin fuente"}</span>
      </div>
      {counter.embedUrl ? (
        <iframe
          className="counter-card__embed"
          src={counter.embedUrl}
          title={`${counter.platform}: ${counter.metric} de ${counter.profile}`}
          loading="eager"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin"
          allowFullScreen
          style={counter.embedHeight ? { height: `${counter.embedHeight}px` } : undefined}
        />
      ) : (
        <div className="counter-card__unavailable" role="status">
          <div className="counter-card__unavailable-title">
            <Radio size={15} />
            <strong>Sin contador verificable</strong>
          </div>
          <p>No mostramos una cifra hasta disponer de una fuente externa que identifique este perfil correctamente.</p>
        </div>
      )}
    </div>
  );
}

export default function SocialCounters() {
  return (
    <section className="social-counters" aria-labelledby="social-counters-title">
      <div className="social-counters__heading">
        <div>
          <p className="section-kicker"><span className="register-dot" /> 02 / MÉTRICAS PÚBLICAS</p>
          <h2 id="social-counters-title">Señal<br /><em>social.</em></h2>
        </div>
        <p className="social-counters__intro">Contadores públicos consultados desde Livecounts. Los valores pueden tardar en cargar y una fuente no verificada nunca se sustituye por un cero.</p>
      </div>
      <div className="social-counters__grid">
        {socialCounters.map(counter => (
          <article className={`counter-card ${counter.accent}`} key={counter.platform}>
            <div className="counter-card__meta">
              <span className="counter-card__platform"><BrandIcon platform={counter.platform} />{counter.platform}</span>
              <span>{counter.metric}</span>
            </div>
            <div className="counter-card__profile"><Users size={14} /> {counter.profile}</div>
            <CounterEmbed counter={counter} />
            <a className="counter-card__source" href={counter.sourceUrl} target="_blank" rel="noreferrer">
              Ver fuente externa <ExternalLink size={13} />
            </a>
          </article>
        ))}
      </div>
      <p className="social-counters__disclaimer">Fuente externa: Livecounts. RuitzoLIVE no modifica ni garantiza la disponibilidad del dato mostrado.</p>
    </section>
  );
}

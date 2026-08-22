import { ExternalLink, Radio, Users } from "lucide-react";

export type SocialCounter = {
  platform: string;
  metric: string;
  profile: string;
  embedUrl?: string;
  sourceUrl: string;
  accent: string;
};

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
    embedUrl: "https://livecounts.nl/tiktok-realtime/embed/?u=ruitzolive",
    sourceUrl: "https://livecounts.nl/tiktok-realtime/?u=ruitzolive",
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
    platform: "YouTube",
    metric: "Suscriptores",
    profile: "UCKSRe8PvUZ0Q4zbV-CgrExQ",
    embedUrl: "https://livecounts.nl/embed/?c=UCKSRe8PvUZ0Q4zbV-CgrExQ&o=0",
    sourceUrl: "https://livecounts.nl/yt-sub-counter/",
    accent: "counter-card--youtube",
  },
  {
    platform: "Twitch",
    metric: "Seguidores",
    profile: "RuitzoLIVE",
    embedUrl: "https://livecounts.io/embed/twitch-live-follower-counter/ruitzolive",
    sourceUrl: "https://livecounts.io/twitch-live-follower-counter/ruitzolive",
    accent: "counter-card--twitch",
  },
];

function CounterEmbed({ counter }: { counter: SocialCounter }) {
  if (!counter.embedUrl) {
    return (
      <div className="counter-card__unavailable" role="status">
        <Radio size={15} />
        <span>Contador externo no disponible en este momento</span>
      </div>
    );
  }

  return (
    <iframe
      className="counter-card__embed"
      src={counter.embedUrl}
      title={`${counter.platform}: ${counter.metric} de ${counter.profile}`}
      loading="eager"
      referrerPolicy="strict-origin-when-cross-origin"
      sandbox="allow-scripts allow-same-origin"
    />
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
        <p className="social-counters__intro">Contadores públicos servidos por livecounts.nl. Los valores pueden tardar en cargar y no se sustituyen por ceros cuando la fuente no responde.</p>
      </div>
      <div className="social-counters__grid">
        {socialCounters.map(counter => (
          <article className={`counter-card ${counter.accent}`} key={counter.platform}>
            <div className="counter-card__meta"><span>{counter.platform}</span><span>{counter.metric}</span></div>
            <div className="counter-card__profile"><Users size={14} /> {counter.profile}</div>
            <CounterEmbed counter={counter} />
            <a className="counter-card__source" href={counter.sourceUrl} target="_blank" rel="noreferrer">
              Ver fuente en livecounts.nl <ExternalLink size={13} />
            </a>
          </article>
        ))}
      </div>
      <p className="social-counters__disclaimer">Fuente externa: livecounts.nl. RuitzoLIVE no modifica ni garantiza la disponibilidad del dato mostrado.</p>
    </section>
  );
}

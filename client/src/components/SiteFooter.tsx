import React, { useEffect, useState } from "react";
import { Crosshair, Eye, Instagram, MessageCircle, Music2, Twitch, Youtube } from "lucide-react";
import { trpc } from "@/lib/trpc";
import BrandMark from "@/components/BrandMark";

export const getCopyrightYear = (date = new Date()) => date.getFullYear();
export const retroCounterClassName = "footer__visit-digits footer__visit-digits--retro";

type SiteFooterProps = {
  description?: string;
  backHref?: string;
  backLabel?: string;
};

export const socialLinks = [
  { label: "guns.lol", href: "https://guns.lol/ruitzolive", icon: Crosshair, featured: true },
  { label: "Instagram", href: "https://instagram.com/ruitzolive", icon: Instagram, featured: false },
  { label: "YouTube", href: "https://youtube.com/channel/UCKSRe8PvUZ0Q4zbV-CgrExQ", icon: Youtube, featured: false },
  { label: "Twitch", href: "https://twitch.tv/ruitzolive", icon: Twitch, featured: false },
  { label: "Discord", href: "https://discord.gg/NcMvcN3j9T", icon: MessageCircle, featured: false },
  { label: "Spotify", href: "https://open.spotify.com/user/dlf3vrcxkqrlue59wqhw3hp4e", icon: Music2, featured: false },
  { label: "Playlists", href: "/playlistbyruitzomusic", icon: Music2, featured: false },
];

const formatCounter = (value: number | null) => {
  if (value === null) return "----";
  return String(Math.max(0, value)).padStart(4, "0");
};

export default function SiteFooter({
  description = "El archivo también se escucha.",
  backHref = "/",
  backLabel = "Volver al archivo ↑",
}: SiteFooterProps) {
  const currentYear = getCopyrightYear();
  const [visitCount, setVisitCount] = useState<number | null>(null);
  const registerVisit = trpc.site.registerVisit.useMutation();

  useEffect(() => {
    registerVisit.mutate(undefined, {
      onSuccess: result => setVisitCount(result.totalVisits),
    });
  }, []);

  return (
    <footer className="footer">
      <div className="footer__main">
        <div className="footer__brand">
          <BrandMark />
          <span>RuitzoLIVE</span>
        </div>
        <p>{description}</p>
        <div className="footer__visit-counter" aria-label={visitCount === null ? "Contador de visitas no disponible" : `Visitas totales: ${visitCount}`}>
          <span className="footer__visit-label"><Eye size={12} /> VISITAS</span>
          <span className={retroCounterClassName} aria-hidden="true">{formatCounter(visitCount)}</span>
        </div>
      </div>
      <div className="footer__connectivity">
        <span className="footer__connectivity-label">Conecta con el archivo</span>
        <nav className="footer__socials" aria-label="Enlaces sociales">
          {socialLinks.map(({ label, href, icon: Icon, featured }) => (
            <a key={label} className={featured ? "is-featured" : undefined} href={href} target="_blank" rel="noreferrer" aria-label={label} title={featured ? `${label} — recomendado` : label}>
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </div>
      <div className="footer__legal">
        <small>Ruitzo Studios Media ©{currentYear}</small>
        <a href={backHref}>{backLabel}</a>
      </div>
    </footer>
  );
}

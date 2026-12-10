import React, { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { trpc } from "@/lib/trpc";
import BrandMark from "@/components/BrandMark";
import OfficialBrandIcon, { type OfficialBrand } from "@/components/OfficialBrandIcon";
import GunsLolLogo from "@/components/GunsLolLogo";

export const getCopyrightYear = (date = new Date()) => date.getFullYear();
export const retroCounterClassName = "footer__visit-digits footer__visit-digits--retro";

type SiteFooterProps = {
  description?: string;
  backHref?: string;
  backLabel?: string;
};

export const socialLinks = [
  { label: "guns.lol", href: "https://guns.lol/ruitzolive", gunsLogo: true, featured: true },
  { label: "Instagram", href: "https://instagram.com/ruitzolive", brand: "Instagram" as OfficialBrand, featured: false },
  { label: "YouTube", href: "https://youtube.com/channel/UCKSRe8PvUZ0Q4zbV-CgrExQ", brand: "YouTube" as OfficialBrand, featured: false },
  { label: "Twitch", href: "https://twitch.tv/ruitzolive", brand: "Twitch" as OfficialBrand, featured: false },
  { label: "Discord", href: "https://discord.gg/NcMvcN3j9T", brand: "Discord" as OfficialBrand, featured: false },
  { label: "Spotify", href: "https://open.spotify.com/user/dlf3vrcxkqrlue59wqhw3hp4e", brand: "Spotify" as OfficialBrand, featured: false },
  { label: "Playlists", href: "/playlistbyruitzomusic", brand: "Spotify" as OfficialBrand, featured: false },
  { label: "Mastodon", href: "https://mastodon.social/@Ruitzo", rel: "me", brand: "Mastodon" as OfficialBrand, featured: false },
];

export const sisterSites = [
  { label: "RuitzoLIVE", href: "https://ruitzolive.blogspot.com" },
  { label: "BrayantheClips", href: "https://brayantheclips2025.manus.space" },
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
          {socialLinks.map(({ label, href, rel, brand, gunsLogo, featured }) => (
            <a key={label} className={featured ? "is-featured" : undefined} href={href} target="_blank" rel={rel ?? "noreferrer"} aria-label={label} title={featured ? `${label} — recomendado` : label}>
              {gunsLogo ? <GunsLolLogo size={15} /> : brand ? <OfficialBrandIcon brand={brand} size={15} /> : null}
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </div>
      <div className="footer__sister-sites">
        <div>
          <span className="footer__connectivity-label">Páginas hermanas</span>
          <p>Otros archivos de Ruitzo y su comunidad.</p>
        </div>
        <nav className="footer__sister-links" aria-label="Páginas hermanas">
          {sisterSites.map(({ label, href }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer">
              <span>{label}</span>
              <span aria-hidden="true">↗</span>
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

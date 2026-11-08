import SiteFooter from "@/components/SiteFooter";
import SocialCounters from "@/components/SocialCounters";
import BrandMark from "@/components/BrandMark";
import OfficialBrandIcon, { type OfficialBrand } from "@/components/OfficialBrandIcon";
import GunsLolLogo from "@/components/GunsLolLogo";
import OfficialNetworkLogo, { type OfficialNetwork } from "@/components/OfficialNetworkLogo";
import { ArrowUpRight, Check, ExternalLink, Link2 } from "lucide-react";
import { useEffect } from "react";

export const networkOptions = [
  {
    number: "01",
    name: "guns.lol",
    url: "https://guns.lol/ruitzolive",
    description: "La opción principal para encontrar todos mis enlaces en un solo perfil.",
    gunsLogo: true,
    recommended: true,
  },
  {
    number: "02",
    name: "Linktree",
    url: "https://linktr.ee/RuitzoLIVE",
    description: "Una alternativa directa para consultar mis plataformas y accesos.",
    brand: "Linktree" as OfficialBrand,
    recommended: false,
  },
  {
    number: "03",
    name: "Beacons",
    url: "https://beacons.ai/ruitzolive",
    description: "Otra presentación de mis enlaces, con un diseño diferente.",
    networkLogo: "Beacons" as OfficialNetwork,
    recommended: false,
  },
  {
    number: "04",
    name: "Carrd",
    url: "https://ruitzolive.carrd.co/",
    description: "Una landing alternativa para visitar mis espacios digitales.",
    networkLogo: "Carrd" as OfficialNetwork,
    recommended: false,
  },
  {
    number: "05",
    name: "Discord",
    url: "https://discord.com/",
    description: "La puerta de entrada a la comunidad y sus conversaciones.",
    brand: "Discord" as OfficialBrand,
    recommended: false,
  },
  {
    number: "06",
    name: "Spotify",
    url: "https://open.spotify.com/",
    description: "Escucha la música que acompaña el archivo y sus sesiones.",
    brand: "Spotify" as OfficialBrand,
    recommended: false,
  },
];

export default function Redes() {
  useEffect(() => {
    document.title = "Redes — RuitzoLIVE";
  }, []);

  return (
    <div className="site-shell redes-page">
      <a className="skip-link" href="#redes-main">Saltar al contenido principal</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / REDES 001</span><span>DIRECTORIO DE CONEXIONES</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><BrandMark /><span>Ruitzo<span>LIVE</span></span></a>
          <nav className="masthead__nav masthead__nav--static" aria-label="Navegación principal">
            <a href="/">Archivo</a><a href="/ruitzolistening">Listening</a><a href="/media">Media</a><a href="/redes" className="is-active" aria-current="page">Redes</a>
          </nav>
          <a className="masthead__cta" href="/">Volver al archivo <ArrowUpRight size={16} /></a>
        </div>
      </header>

      <main id="redes-main">
        <section className="redes-hero" aria-labelledby="redes-title">
          <div className="redes-hero__copy">
            <p className="section-kicker"><span className="register-dot" /> RUITZO / CONEXIONES</p>
            <h1 id="redes-title">Mis redes<br /><em>sociales.</em></h1>
            <p>Un directorio pequeño para elegir cómo encontrarme en internet.</p>
          </div>
          <aside className="redes-notice" aria-label="Aviso aclaratorio">
            <div className="redes-notice__mark"><Link2 size={18} /></div>
            <div>
              <p className="section-kicker">AVISO ACLARATORIO</p>
              <p>Estas opciones tienen diseños diferentes y cada uno funciona igual que los demás. Esto se hizo en caso de que no funcione alguna de estas opciones, optando como alternativas y una como principal: <strong>guns.lol</strong>.</p>
            </div>
          </aside>
        </section>

        <section className="redes-directory" aria-labelledby="directory-title">
          <div className="redes-directory__heading">
            <div><p className="section-kicker"><span className="register-dot" /> 01 / ALTERNATIVAS</p><h2 id="directory-title">Elige tu<br />entrada.</h2></div>
            <span className="redes-directory__count">06 OPCIONES</span>
          </div>
          <div className="network-grid">
            {networkOptions.map(option => (
              <a className={`network-card network-card--${option.name.toLowerCase()} ${option.recommended ? "network-card--recommended" : ""}`} href={option.url} target="_blank" rel="noreferrer" key={option.name}>
                <span className="network-card__number">{option.number}</span>
                <div className="network-card__body">
                  <div className="network-card__title"><h3>{option.gunsLogo ? <GunsLolLogo size={18} /> : option.networkLogo ? <OfficialNetworkLogo network={option.networkLogo} size={18} /> : option.brand ? <OfficialBrandIcon brand={option.brand} size={18} /> : null}{option.name}</h3>{option.recommended && <span className="network-card__badge"><Check size={12} /> Recomendado</span>}</div>
                  <p>{option.description}</p>
                  <span className="network-card__action">Visitar opción <ExternalLink size={14} /></span>
                </div>
                <ArrowUpRight className="network-card__arrow" size={22} />
              </a>
            ))}
          </div>
        </section>

        <SocialCounters />
        <section className="redes-footnote"><span className="redes-footnote__line" /><p>Si una puerta falla, prueba otra. La conexión continúa.</p></section>
      </main>
      <SiteFooter description="Un archivo con varias puertas de entrada." />
    </div>
  );
}

import SiteFooter from "@/components/SiteFooter";
import { ArrowLeft, ArrowUpRight, Construction, HardHat, Sparkles } from "lucide-react";

const constructionAsset = "/manus-storage/ruitzolive-media-construction_551b0584.jpg";

export default function Media() {
  return (
    <div className="site-shell media-page">
      <a className="skip-link" href="#media-main">Saltar al contenido principal</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / MEDIA 001</span><span>SECCIÓN EN CONSTRUCCIÓN</span></div>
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
        <section className="media-construction" style={{ backgroundImage: `url(${constructionAsset})` }} aria-labelledby="media-title">
          <div className="media-construction__veil" />
          <div className="media-construction__meta"><span><Construction size={15} /> RZ / WORKSITE 001</span><span>EST. 2026</span></div>
          <div className="construction-sign">
            <div className="construction-sign__stripe" aria-hidden="true" />
            <div className="construction-sign__content">
              <div className="construction-sign__eyebrow"><HardHat size={17} /> ARCHIVO EN OBRA</div>
              <h1 id="media-title">PROXIMAMENTE</h1>
              <p>Aquí habrá algo especial 🙂🙃</p>
              <div className="construction-sign__footer"><span><Sparkles size={14} /> RuitzoLIVE Media</span><span>NO TOCAR</span></div>
            </div>
            <div className="construction-sign__stripe construction-sign__stripe--bottom" aria-hidden="true" />
          </div>
          <div className="media-construction__bottom"><a href="/"><ArrowLeft size={16} /> Volver al archivo</a><span>Reels / YouTube / Twitch / más</span></div>
        </section>
      </main>
      <SiteFooter description="Reels / YouTube / Twitch / más." />
    </div>
  );
}

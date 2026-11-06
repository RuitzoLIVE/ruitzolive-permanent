import React, { useEffect } from "react";
import SiteFooter from "@/components/SiteFooter";
import BrandMark from "@/components/BrandMark";
import { ArrowLeft, ArrowUpRight, Sparkles } from "lucide-react";

export default function AboutRuitzo() {
  useEffect(() => {
    document.title = "Acerca de Ruitzo — RuitzoLIVE";
  }, []);

  return (
    <div className="site-shell about-page">
      <a className="skip-link" href="#acerca-main">Saltar al contenido principal</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / ACERCA 001</span><span>EL ARCHIVO DETRÁS DEL ARCHIVO</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><BrandMark /><span>Ruitzo<span>LIVE</span></span></a>
          <nav className="masthead__nav masthead__nav--static" aria-label="Navegación principal">
            <a href="/">Archivo</a><a className="is-active" href="/acercaderuitzo" aria-current="page">Sobre Ruitzo</a><a href="/media">Media</a><a href="/ruitzolistening">Listening</a><a href="/redes">Redes</a>
          </nav>
          <a className="masthead__cta" href="/">Volver al archivo <ArrowUpRight size={16} /></a>
        </div>
      </header>

      <main id="acerca-main">
        <section className="about-hero" aria-labelledby="about-title">
          <div className="about-hero__index" aria-hidden="true">01</div>
          <div className="about-hero__copy">
            <p className="section-kicker"><span className="register-dot" /> RUITZO / MANIFIESTO</p>
            <h1 id="about-title">Acerca<br /><em>de Ruitzo.</em></h1>
            <p>Un archivo vivo para guardar lo que el algoritmo quiso esconder: momentos fuera de contexto, videos perdidos y pequeñas pruebas de que internet sigue siendo raro.</p>
          </div>
          <a className="about-hero__back" href="/"><ArrowLeft size={16} /> Volver al archivo</a>
        </section>

        <section className="about-grid" aria-label="Información sobre RuitzoLIVE">
          <article className="about-card about-card--statement">
            <span className="about-card__number">01 / LA IDEA</span>
            <h2>Guardar lo<br /><em>inesperado.</em></h2>
            <p>RuitzoLIVE reúne clips, reels, videos random y hallazgos de internet en un espacio editorial que no pretende explicarlo todo. Aquí el contexto puede faltar, pero el registro permanece.</p>
          </article>
          <article className="about-card about-card--details">
            <span className="about-card__number">02 / QUÉ HAY AQUÍ</span>
            <ul>
              <li><Sparkles size={16} /> Archivo de publicaciones y entradas.</li>
              <li><Sparkles size={16} /> Media separada por plataforma.</li>
              <li><Sparkles size={16} /> Listening, playlists y conexiones sociales.</li>
              <li><Sparkles size={16} /> Un sitio que sigue creciendo por capas.</li>
            </ul>
          </article>
        </section>

        <section className="about-closing" aria-label="Cierre del manifiesto">
          <p className="section-kicker"><span className="register-dot" /> RUITZO LIVE / SIN CONTEXTO</p>
          <p>Entra bajo tu propio riesgo. Explora lo último del archivo y vuelve cuando internet vuelva a ponerse raro.</p>
          <a className="button button--lime" href="/media">Explorar media <ArrowUpRight size={17} /></a>
        </section>
      </main>
      <SiteFooter description="El archivo también tiene una historia detrás." />
    </div>
  );
}

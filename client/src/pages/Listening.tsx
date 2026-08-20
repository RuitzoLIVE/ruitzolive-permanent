/* Style direction: Archivo Op-art — dark editorial listening room, paper panels, acid-lime signal accents. */
import { ArrowUpRight, Headphones, Radio, ExternalLink } from "lucide-react";
import { useEffect } from "react";

const widgetUrl = "https://lastfm-recently-played.vercel.app/api?user=Ruitzo";
const profileUrl = "https://www.last.fm/user/Ruitzo";
const tagUrl = "https://www.last.fm/es/tag/ruitzo-approved";

export default function Listening() {
  useEffect(() => {
    document.title = "Lo que Ruitzo Escucha Ahora Mismo — RuitzoLIVE";
  }, []);

  return (
    <div className="site-shell listening-page">
      <a className="skip-link" href="#listening-content">Saltar al contenido</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / LISTENING 001</span><span>LO QUE SUENA DEL OTRO LADO</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio">
            <img src="/manus-storage/ruitzolive-mark_df40bd4d.png" alt="" className="brand__mark" />
            <span>Ruitzo<span>LIVE</span></span>
          </a>
          <nav className="masthead__nav masthead__nav--always" aria-label="Navegación principal">
            <a href="/">Archivo</a>
            <a href="/ruitzolistening" aria-current="page">Listening</a>
          </nav>
          <a className="masthead__cta" href={profileUrl} target="_blank" rel="noreferrer">Perfil Last.fm <ArrowUpRight size={16} /></a>
        </div>
      </header>

      <main id="listening-content">
        <section className="listening-hero" aria-labelledby="listening-title">
          <div className="listening-hero__texture" aria-hidden="true" />
          <div className="listening-hero__copy">
            <p className="section-kicker"><span className="register-dot" /> RUITZO / EN TIEMPO REAL</p>
            <h1 id="listening-title">Lo que Ruitzo <em>escucha</em> ahora mismo.</h1>
            <p>Una ventana directa a los scrobbles recientes. Si cambia la canción, cambia el archivo.</p>
          </div>
          <div className="listening-hero__stamp"><Radio size={18} /><span>LIVE<br />SIGNAL</span></div>
        </section>

        <section className="listening-stage" aria-labelledby="recent-title">
          <div className="listening-stage__intro">
            <div className="section-kicker"><span className="register-dot" /> 01 / SEÑAL ABIERTA</div>
            <h2 id="recent-title">Reproducción reciente</h2>
            <p>El widget conserva el usuario de Last.fm <strong>Ruitzo</strong> y se actualiza desde su servicio público de actividad reciente.</p>
          </div>

          <div className="lastfm-card">
            <div className="lastfm-card__topline"><span><Headphones size={15} /> LAST.FM / RUITZO</span><span className="lastfm-live"><i /> ACTIVO</span></div>
            <a className="lastfm-widget" href={profileUrl} target="_blank" rel="noreferrer" aria-label="Abrir el perfil de Ruitzo en Last.fm">
              <img src={widgetUrl} width="350" height="auto" alt="Canciones reproducidas recientemente por Ruitzo en Last.fm" />
            </a>
            <div className="lastfm-card__footer">
              <a className="button button--lime" href={tagUrl} target="_blank" rel="noreferrer">Explorar Ruitzo-approved <ArrowUpRight size={17} /></a>
              <a className="text-link" href={profileUrl} target="_blank" rel="noreferrer">Abrir perfil completo <ExternalLink size={15} /></a>
            </div>
          </div>
        </section>

        <section className="listening-note" aria-label="Nota de integración">
          <span className="listening-note__number">02</span>
          <p>La API oficial de Last.fm requiere una API key. Esta versión usa el widget público solicitado para no exponer credenciales en el navegador; la integración directa puede añadirse después mediante un proxy seguro.</p>
        </section>
      </main>

      <footer className="footer">
        <div className="footer__brand"><img src="/manus-storage/ruitzolive-mark_df40bd4d.png" alt="" /><span>RuitzoLIVE</span></div>
        <p>El archivo también se escucha.</p>
        <a href="/">Volver al archivo ↑</a>
      </footer>
    </div>
  );
}

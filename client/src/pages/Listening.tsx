/* Style direction: Archivo Op-art — dark editorial listening room, paper panels, acid-lime signal accents. */
import { ArrowUpRight, ExternalLink, Headphones, Loader2, Radio } from "lucide-react";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";

const widgetUrl = "https://lastfm-recently-played.vercel.app/api?user=Ruitzo";
const profileUrl = "https://www.last.fm/user/Ruitzo";
const tagUrl = "https://www.last.fm/es/tag/ruitzo-approved";
const periods = [
  { value: "7day" as const, label: "Semana" },
  { value: "1month" as const, label: "Mes" },
  { value: "12month" as const, label: "Año" },
];

const formatNumber = (value: number) => new Intl.NumberFormat("es-ES").format(value);

export default function Listening() {
  const [period, setPeriod] = useState<"7day" | "1month" | "12month">("7day");
  const stats = trpc.lastfm.stats.useQuery({ period });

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

        <section className="listening-stats" aria-labelledby="stats-title">
          <div className="listening-stats__header">
            <div>
              <div className="section-kicker"><span className="register-dot" /> 02 / MAPA DE ESCUCHA</div>
              <h2 id="stats-title">Tus obsesiones recientes</h2>
              <p>Datos reales de Last.fm para <strong>Ruitzo</strong>. Cambia el periodo para comparar el pulso de tu archivo.</p>
            </div>
            <div className="period-switch" role="group" aria-label="Periodo de estadísticas">
              {periods.map((item) => (
                <button key={item.value} className={period === item.value ? "is-active" : ""} onClick={() => setPeriod(item.value)} aria-pressed={period === item.value}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {stats.isLoading && (
            <div className="stats-status" role="status"><Loader2 className="spin" size={20} /> Consultando el archivo de Last.fm…</div>
          )}

          {!stats.isLoading && stats.data?.available && (
            <>
              <div className="stats-summary" aria-label="Resumen de scrobbling">
                <div className="stat-tile"><span>SCROBBLES TOTALES</span><strong>{formatNumber(stats.data.playcount)}</strong><small>historial acumulado</small></div>
                <div className="stat-tile"><span>ARTISTAS EN EL RADAR</span><strong>{stats.data.artists.length}</strong><small>top del periodo</small></div>
                <div className="stat-tile"><span>ÁLBUMES EN ROTACIÓN</span><strong>{stats.data.albums.length}</strong><small>top del periodo</small></div>
              </div>
              <div className="stats-grid">
                <div className="stats-panel">
                  <div className="stats-panel__heading"><span>01</span><h3>Artistas favoritos</h3></div>
                  <ol className="ranked-list">
                    {stats.data.artists.map((artist: { name: string; playcount: number; url: string }) => (
                      <li key={artist.name}><span className="rank">{String(stats.data.artists.indexOf(artist) + 1).padStart(2, "0")}</span><div><a href={artist.url} target="_blank" rel="noreferrer">{artist.name}</a><small>{formatNumber(artist.playcount)} scrobbles</small></div></li>
                    ))}
                  </ol>
                </div>
                <div className="stats-panel">
                  <div className="stats-panel__heading"><span>02</span><h3>Álbumes escuchados</h3></div>
                  <ol className="ranked-list">
                    {stats.data.albums.map((album: { name: string; artist: string; playcount: number; url: string }) => (
                      <li key={`${album.artist}-${album.name}`}><span className="rank">{String(stats.data.albums.indexOf(album) + 1).padStart(2, "0")}</span><div><a href={album.url} target="_blank" rel="noreferrer">{album.name}</a><small>{album.artist} · {formatNumber(album.playcount)} scrobbles</small></div></li>
                    ))}
                  </ol>
                </div>
              </div>
            </>
          )}

          {!stats.isLoading && (!stats.data || !stats.data.available) && (
            <div className="stats-status stats-status--warning" role="status">
              <div>
                <strong>La consulta directa está en modo diagnóstico.</strong>
                <p>{stats.data?.reason ?? "No se pudo consultar Last.fm."}</p>
                {stats.data?.diagnostic && (
                  <small className="stats-diagnostic">
                    Método: {stats.data.diagnostic.method} · HTTP: {stats.data.diagnostic.httpStatus ?? "sin respuesta"} · Código Last.fm: {stats.data.diagnostic.lastfmCode ?? "sin código"}
                    {stats.data.diagnostic.hint ? ` · ${stats.data.diagnostic.hint}` : ""}
                  </small>
                )}
                <p>No mostramos datos inventados. Si el dominio publicado obtiene acceso al servicio, aquí aparecerán tus artistas, scrobbles y álbumes reales.</p>
              </div>
            </div>
          )}
        </section>

        <section className="listening-note" aria-label="Nota de integración">
          <span className="listening-note__number">03</span>
          <p>La integración usa la API oficial de Last.fm desde el servidor. La API key permanece privada y los periodos corresponden a semana (7 días), mes (1 mes) y año (12 meses).</p>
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

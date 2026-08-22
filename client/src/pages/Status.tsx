import SiteFooter from "@/components/SiteFooter";
import { Activity, ArrowUpRight, CheckCircle2, Clock3, History, TriangleAlert } from "lucide-react";
import { useEffect } from "react";
import { trpc } from "@/lib/trpc";

const statusLabels = {
  operational: "Operativo",
  degraded: "Degradado",
  unknown: "Sin verificar",
} as const;

const incidentLabels = {
  investigating: "Investigando",
  identified: "Identificada",
  monitoring: "En observación",
  resolved: "Resuelta",
} as const;

function formatDate(value: string | Date | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function Status() {
  const status = trpc.site.status.useQuery(undefined, {
    refetchInterval: 30_000,
    refetchIntervalInBackground: true,
  });

  useEffect(() => {
    document.title = "Estado del sitio — RuitzoLIVE";
  }, []);

  const components = status.data?.components ?? [];
  const hasIncident = components.some(component => component.status === "degraded");
  const overallLabel = status.isLoading ? "Comprobando" : hasIncident ? "Incidencia detectada" : "Todos los sistemas operativos";

  return (
    <div className="site-shell status-page">
      <a className="skip-link" href="#status-main">Saltar al contenido principal</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / STATUS 001</span><span>SEÑAL DE SERVICIO PÚBLICA</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><img src="/manus-storage/ruitzolive-mark_df40bd4d.png" alt="" className="brand__mark" /><span>Ruitzo<span>LIVE</span></span></a>
          <nav className="masthead__nav masthead__nav--static" aria-label="Navegación principal">
            <a href="/">Archivo</a><a href="/ruitzolistening">Listening</a><a href="/media">Media</a><a className="is-active" href="/estado" aria-current="page">Estado</a>
          </nav>
          <a className="masthead__cta" href="/">Volver al archivo <ArrowUpRight size={16} /></a>
        </div>
      </header>

      <main id="status-main">
        <section className="status-hero" aria-labelledby="status-title">
          <div>
            <p className="section-kicker"><span className="register-dot" /> RUITZO / SEÑAL PÚBLICA</p>
            <h1 id="status-title">Estado del sitio.</h1>
            <p>Una lectura transparente de los componentes que mantienen vivo el archivo. Esta página se actualiza automáticamente cada 30 segundos.</p>
          </div>
          <div className={`status-hero__signal ${hasIncident ? "is-degraded" : ""}`}>
            {hasIncident ? <TriangleAlert size={28} /> : <CheckCircle2 size={28} />}
            <strong>{overallLabel}</strong>
            <span>{status.data ? `Última comprobación: ${formatDate(status.data.checkedAt)}` : "Conectando con la señal…"}</span>
          </div>
        </section>

        <section className="status-section" aria-labelledby="components-title">
          <div className="section-kicker"><span className="register-dot" /> 01 / COMPONENTES</div>
          <div className="status-section__heading"><h2 id="components-title">Pulso del sistema</h2><span className="status-refresh"><Clock3 size={14} /> Cada 30 s</span></div>
          {status.isLoading ? <div className="status-empty">Comprobando componentes…</div> : status.isError ? <div className="status-empty status-empty--error">No se pudo obtener el estado en este momento.</div> : <div className="status-components">{components.map(component => <article className="status-component" key={component.id}><div className={`status-component__dot status-component__dot--${component.status}`} /><div><h3>{component.name}</h3><p>{component.detail}</p></div><strong>{statusLabels[component.status]}</strong></article>)}</div>}
        </section>

        <section className="status-history" aria-labelledby="history-title">
          <div className="section-kicker"><span className="register-dot" /> 02 / HISTORIAL</div>
          <div className="status-section__heading"><h2 id="history-title"><History size={25} /> Incidencias</h2><span>Fechas en hora local</span></div>
          {status.data?.incidents?.length ? <div className="incident-list">{status.data.incidents.map(incident => <article className="incident" key={incident.id}><div><p className="incident__date">{formatDate(incident.startedAt)} — {incident.resolvedAt ? formatDate(incident.resolvedAt) : "En curso"}</p><h3>{incident.title}</h3><p>{incident.description || "Sin descripción adicional."}</p></div><span className={`incident__status incident__status--${incident.status}`}>{incidentLabels[incident.status]}</span></article>)}</div> : <div className="status-empty status-empty--quiet"><History size={20} /><p>Aún no hay incidencias registradas en el historial.</p><small>Los eventos se mostrarán aquí cuando exista un registro verificable.</small></div>}
        </section>

        <section className="status-note"><Activity size={18} /><p>La señal se genera desde el servidor y no utiliza datos simulados. Si un componente no puede verificarse, se muestra como “Sin verificar”.</p></section>
      </main>
      <SiteFooter description="Transparencia para un archivo siempre vivo." />
    </div>
  );
}

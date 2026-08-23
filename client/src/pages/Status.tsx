import SiteFooter from "@/components/SiteFooter";
import { ArrowUpRight, CheckCircle2, Clock3, History, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";

const statusLabels = {
  operational: "Operativo",
  degraded: "Degradado",
  unknown: "Sin verificar",
} as const;

export const publicPages = [
  { name: "Archivo", path: "/", description: "Portada y archivo editorial" },
  { name: "Listening", path: "/ruitzolistening", description: "Lo que Ruitzo escucha" },
  { name: "Media", path: "/media", description: "Contenido en construcción" },
  { name: "Redes", path: "/redes", description: "Alternativas de presencia social" },
  { name: "Estado", path: "/estado", description: "Salud e incidencias del sitio" },
] as const;

export const siteCorrections = [
  { title: "Visitas sin inflación", description: "El contador fue reiniciado para comenzar un registro limpio; desde esta corrección, una recarga o repetición no se suma como una visita nueva." },
  { title: "Footer más conectado", description: "Se conservaron los accesos sociales, se destacó guns.lol y se mantuvo el contador retro en formato compacto." },
  { title: "Navegación móvil visible", description: "Redes y Estado ahora aparecen en el menú del teléfono sin duplicar opciones." },
  { title: "Archivo audiovisual", description: "Media tiene su espacio propio con una señal de Próximamente para el contenido futuro." },
  { title: "Escucha en directo", description: "Listening conserva el widget de Last.fm, estadísticas y filtros del archivo musical." },
  { title: "Estado transparente", description: "Esta página reúne el pulso del sistema, las rutas públicas y el historial verificable de incidencias." },
  { title: "Errores OAuth identificados", description: "El aviso de autenticación ya no atribuye a Google los errores sin prefijo; Manus, Google, Discord y X se resuelven por namespaces explícitos y el resto usa una descripción neutral." },
] as const;

type PageStatus = keyof typeof statusLabels;

export function getPageStatus(httpStatus: number, ok: boolean): PageStatus {
  return ok ? "operational" : httpStatus >= 500 ? "degraded" : "unknown";
}

const incidentLabels = {
  investigating: "Investigando",
  identified: "Identificada",
  monitoring: "En observación",
  resolved: "Resuelta",
  unresolved: "Sin solución",
} as const;

function formatDate(value: string | Date | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatDuration(startedAt: string | Date, resolvedAt: string | Date | null) {
  const start = new Date(startedAt).getTime();
  const end = resolvedAt ? new Date(resolvedAt).getTime() : Date.now();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return "Duración no disponible";
  const totalMinutes = Math.max(1, Math.round((end - start) / 60_000));
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
}

export default function Status() {
  const status = trpc.site.status.useQuery(undefined, {
    refetchInterval: 30_000,
    refetchIntervalInBackground: true,
  });
  const [pageStatuses, setPageStatuses] = useState<Record<string, PageStatus>>({});

  useEffect(() => {
    document.title = "Estado del sitio — RuitzoLIVE";
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const checkPages = async () => {
      const results = await Promise.all(publicPages.map(async page => {
        try {
          const response = await fetch(page.path, { method: "GET", cache: "no-store", headers: { Accept: "text/html" }, signal: controller.signal });
          return [page.path, getPageStatus(response.status, response.ok)] as const;
        } catch {
          return [page.path, "unknown"] as const;
        }
      }));
      if (active) setPageStatuses(Object.fromEntries(results));
    };
    void checkPages();
    const interval = window.setInterval(checkPages, 30_000);
    return () => { active = false; controller.abort(); window.clearInterval(interval); };
  }, []);

  const components = status.data?.components ?? [];
  const hasIncident = components.some(component => component.status === "degraded");
  const overallLabel = status.isLoading ? "Comprobando" : hasIncident ? "Incidencia detectada" : "Todos los sistemas operativos";
  const pageStatus = status.data && !status.isError ? "operational" : "unknown";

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

        <section className="status-pages" aria-labelledby="pages-title">
          <div className="section-kicker"><span className="register-dot" /> 02 / PÁGINAS PÚBLICAS</div>
          <div className="status-section__heading"><h2 id="pages-title">Mapa del sitio</h2><span>Rutas monitorizadas</span></div>
          <div className="status-page-grid" role="list">
            {publicPages.map(page => { const currentPageStatus = pageStatuses[page.path] ?? pageStatus; return <a className="status-page-row" href={page.path} key={page.path} role="listitem"><span className="status-page-row__index">{String(publicPages.indexOf(page) + 1).padStart(2, "0")}</span><span className="status-page-row__name"><strong>{page.name}</strong><small>{page.description}</small></span><span className={`status-page-row__state status-page-row__state--${currentPageStatus}`}><span className={`status-component__dot status-component__dot--${currentPageStatus}`} />{statusLabels[currentPageStatus]}</span><ArrowUpRight size={16} /></a>; })}
          </div>
          <p className="status-pages__note">Cada celda enlaza con su página correspondiente. La ruta se comprueba por separado cada 30 segundos desde esta página; si no puede verificarse, se muestra “Sin verificar”.</p>
        </section>

        <section className="status-history" aria-labelledby="history-title">
          <div className="section-kicker"><span className="register-dot" /> 03 / HISTORIAL</div>
          <div className="status-section__heading"><h2 id="history-title"><History size={25} /> Incidencias</h2><span>Detalle, impacto y seguimiento</span></div>
          {status.data?.incidents?.length ? <div className="incident-list">{status.data.incidents.map((incident, index) => <article className={`incident incident--${incident.status}`} key={incident.id}>
            <div className="incident__rail"><span className="incident__number">{String(index + 1).padStart(2, "0")}</span><span className="incident__marker" aria-hidden="true" /></div>
            <div className="incident__body"><div className="incident__topline"><p className="incident__date">{formatDate(incident.startedAt)}</p><span className={`incident__status incident__status--${incident.status}`}>{incidentLabels[incident.status]}</span></div><h3>{incident.title}</h3><div className="incident__meta"><span><small>Componente</small><strong>{incident.component}</strong></span><span><small>Duración</small><strong>{formatDuration(incident.startedAt, incident.resolvedAt)}</strong></span><span><small>Actualizado</small><strong>{incident.resolvedAt ? formatDate(incident.resolvedAt) : "En curso"}</strong></span></div><div className="incident__detail"><span className="incident__detail-label">Detalle del problema</span><p>{incident.description || "Sin descripción adicional."}</p></div></div>
          </article>)}</div> : <div className="status-empty status-empty--quiet"><History size={20} /><p>Aún no hay incidencias registradas en el historial.</p><small>Los eventos se mostrarán aquí cuando exista un registro verificable.</small></div>}
        </section>

        <section className="status-report" aria-labelledby="report-title">
          <div className="section-kicker"><span className="register-dot" /> 04 / INFORME DE ACTUALIZACIÓN</div>
          <div className="status-section__heading"><h2 id="report-title">Qué se corrigió</h2><span>Resumen del archivo</span></div>
          <p className="status-report__intro">Esta actualización reúne los cambios aplicados para que RuitzoLIVE sea más claro, estable y fácil de recorrer.</p>
          <div className="status-report__grid">
            {siteCorrections.map((correction, index) => <article className="status-report__item" key={correction.title}><span className="status-report__index">{String(index + 1).padStart(2, "0")}</span><CheckCircle2 size={18} /><div><h3>{correction.title}</h3><p>{correction.description}</p></div></article>)}
          </div>
        </section>

      </main>
      <SiteFooter description="Transparencia para un archivo siempre vivo." />
    </div>
  );
}

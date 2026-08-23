import SiteFooter from "@/components/SiteFooter";
import { Activity, ArrowUpRight, CheckCircle2, Clock3, History, TriangleAlert } from "lucide-react";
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
] as const;

type PageStatus = keyof typeof statusLabels;

export function getPageStatus(httpStatus: number, ok: boolean): PageStatus {
  return ok ? "operational" : httpStatus >= 500 ? "degraded" : "unknown";
}

const incidentLabels = {
  investigating: "Investigando",
  identified: "Identificada",
  monitoring: "En observación",
  resolved: "Solucionado",
} as const;

export const incidentReport = [
  {
    id: "global-maintenance",
    title: "Pantalla global de mantenimiento por red",
    status: "monitoring" as const,
    summary: "El dominio mostró la pantalla de mantenimiento desde una conexión Wi‑Fi, mientras que con datos móviles y sin VPN cargó la aplicación.",
    evidence: "Las comprobaciones externas disponibles devolvieron HTTP 200 con la portada real; la diferencia por red impide declarar el incidente solucionado para todos los visitantes.",
    nextStep: "Revisar el dominio desde la misma red Wi‑Fi, sin VPN, y comparar DNS/caché del operador.",
  },
  {
    id: "oauth-session",
    title: "Inicio de sesión y retorno a /cuenta",
    status: "monitoring" as const,
    summary: "Se corrigió el flujo de retorno y el botón circular de perfil cambia entre /login y /cuenta según auth.me; /cuenta incluye cierre de sesión.",
    evidence: "La suite automatizada valida rutas, callbacks, estado de sesión, navegación y logout, pero el acceso real con las cuentas del usuario aún debe confirmarse en producción.",
    nextStep: "Repetir Google, Discord y X en producción y conservar cualquier mensaje visible de /login si un proveedor rechaza el callback.",
  },
  {
    id: "spa-404",
    title: "404 en rutas directas",
    status: "resolved" as const,
    summary: "Se reforzó el fallback de producción para resolver index.html desde las ubicaciones posibles del bundle y mantener la navegación SPA.",
    evidence: "La portada y las rutas públicas fueron compiladas y verificadas con respuesta 200 en el entorno de producción disponible.",
    nextStep: "Sin acción pendiente; volver a abrir una incidencia si reaparece después de una publicación.",
  },
  {
    id: "blogger-sync",
    title: "Sincronización Blogger sin duplicados",
    status: "resolved" as const,
    summary: "La sincronización idempotente importó las entradas existentes, evitó duplicados y dejó registrado el UID de la tarea diaria.",
    evidence: "La segunda ejecución no creó registros duplicados y las pruebas del servicio, callback autorizado y estado persistido fueron aprobadas.",
    nextStep: "Sin acción pendiente; el cron diario continuará siendo monitorizado.",
  },
] as const;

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
          <div className="status-section__heading"><h2 id="history-title"><History size={25} /> Incidencias</h2><span>Fechas en hora local</span></div>
          {status.data?.incidents?.length ? <div className="incident-list">{status.data.incidents.map(incident => <article className="incident" key={incident.id}><div><p className="incident__date">{formatDate(incident.startedAt)} — {incident.resolvedAt ? formatDate(incident.resolvedAt) : "En curso"}</p><h3>{incident.title}</h3><p>{incident.description || "Sin descripción adicional."}</p></div><span className={`incident__status incident__status--${incident.status}`}>{incidentLabels[incident.status]}</span></article>)}</div> : <div className="status-empty status-empty--quiet"><History size={20} /><p>Aún no hay incidencias registradas en el historial.</p><small>Los eventos se mostrarán aquí cuando exista un registro verificable.</small></div>}
        </section>

        <section className="status-report" aria-labelledby="report-title">
          <div className="section-kicker"><span className="register-dot" /> 04 / INFORME DE ACTUALIZACIÓN</div>
          <div className="status-section__heading"><h2 id="report-title">Qué se corrigió</h2><span>Resumen del archivo</span></div>
          <p className="status-report__intro">Esta actualización reúne los cambios aplicados para que RuitzoLIVE sea más claro, estable y fácil de recorrer.</p>
          <div className="status-report__grid">
            {siteCorrections.map((correction, index) => <article className="status-report__item" key={correction.title}><span className="status-report__index">{String(index + 1).padStart(2, "0")}</span><CheckCircle2 size={18} /><div><h3>{correction.title}</h3><p>{correction.description}</p></div></article>)}
          </div>
        </section>

        <section className="status-report" aria-labelledby="incident-report-title">
          <div className="section-kicker"><span className="register-dot" /> 05 / REPORTE DE INCIDENCIAS</div>
          <div className="status-section__heading"><h2 id="incident-report-title">Estado actual de cada incidente</h2><span>Actualizado con evidencia</span></div>
          <p className="status-report__intro">Este informe distingue entre correcciones verificadas y asuntos que todavía dependen de una comprobación desde la red o las cuentas reales del visitante. “Solucionado” solo se utiliza cuando existe evidencia suficiente.</p>
          <div className="incident-report-list">
            {incidentReport.map((incident) => (
              <article className="incident-report-item" key={incident.id}>
                <div className="incident-report-item__top"><span className={`incident__status incident__status--${incident.status}`}>{incidentLabels[incident.status]}</span><span className="incident-report-item__id">{incident.id}</span></div>
                <h3>{incident.title}</h3>
                <p>{incident.summary}</p>
                <div className="incident-report-item__evidence"><strong>Evidencia:</strong> {incident.evidence}</div>
                <p className="incident-report-item__next"><strong>Siguiente paso:</strong> {incident.nextStep}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="status-note"><Activity size={18} /><p>La señal se genera desde el servidor y no utiliza datos simulados. Si un componente no puede verificarse, se muestra como “Sin verificar”.</p></section>
      </main>
      <SiteFooter description="Transparencia para un archivo siempre vivo." />
    </div>
  );
}

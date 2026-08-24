import SiteFooter from "@/components/SiteFooter";
import { ArrowUpRight, CheckCircle2, Clock3, History, SlidersHorizontal, Sparkles, TriangleAlert } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";

const statusLabels = {
  operational: "Operativo",
  degraded: "Degradado",
  unknown: "Sin verificar",
} as const;

export type SitePage = {
  name: string;
  path: string;
  description: string;
  requiresSession?: boolean;
};

export const publicPages: readonly SitePage[] = [
  { name: "Archivo", path: "/", description: "Portada y archivo editorial" },
  { name: "Listening", path: "/ruitzolistening", description: "Lo que Ruitzo escucha" },
  { name: "Media", path: "/media", description: "Contenido en construcción" },
  { name: "Redes", path: "/redes", description: "Alternativas de presencia social" },
  { name: "Cuenta", path: "/cuenta", description: "Perfil y cuentas vinculadas", requiresSession: true },
  { name: "Estado", path: "/estado", description: "Salud e incidencias del sitio" },
] as const;

export const siteNews = [
  { title: "Cuentas vinculadas más claras", description: "La configuración de cuenta ahora señala con texto e icono cuando Google, Discord o Twitch ya están vinculados, sin modificar las acciones para vincular o desvincular." },
  { title: "Acceso con Twitch", description: "Twitch se integra junto con Google y Discord como método público de inicio de sesión y vinculación de cuenta." },
  { title: "Avatar y perfil ampliados", description: "Las personas con sesión pueden elegir una imagen disponible de Google, Discord, Twitch, Gravatar o una imagen personalizada, y verla antes de guardar." },
  { title: "Apariencia y avisos", description: "El menú reúne el selector de apariencia y un acceso independiente a las notificaciones públicas de contenido nuevo." },
] as const;

export const siteResolved = [
  { title: "Visitas sin inflación", description: "El contador fue reiniciado para comenzar un registro limpio; desde esta corrección, una recarga o repetición no se suma como una visita nueva." },
  { title: "Páginas y navegación consolidadas", description: "Archivo, Listening, Media, Redes, Estado, Cuenta y las páginas legales cuentan con rutas definidas, navegación de salida y adaptación para teléfonos." },
  { title: "Footer más conectado", description: "Se conservaron los accesos sociales, se destacó guns.lol y se mantuvo el contador retro en formato compacto." },
  { title: "Navegación móvil visible", description: "Redes y Estado ahora aparecen en el menú del teléfono sin duplicar opciones." },
  { title: "Apariencia personalizable", description: "El sitio puede alternar entre modo claro y oscuro, además de aplicar una paleta HEX de forma persistente en las superficies compartidas." },
  { title: "Archivo audiovisual", description: "Media tiene su espacio propio con una señal de Próximamente para el contenido futuro." },
  { title: "Escucha en directo", description: "Listening conserva el widget de Last.fm, estadísticas y filtros del archivo musical." },
  { title: "Redes y métricas integradas", description: "La página Redes centraliza alternativas de presencia social y conserva los contadores disponibles mediante sus integraciones públicas." },
  { title: "Avisos de contenido centralizados", description: "Las notificaciones públicas de contenido nuevo tienen un acceso independiente y se muestran tanto a visitantes como a personas con sesión." },
  { title: "Acceso público reforzado", description: "Google, Discord y Twitch están disponibles para el público; la cuenta administrativa de Manus permanece separada de los accesos sociales." },
  { title: "Perfil y cuentas vinculadas", description: "La cuenta permite gestionar identidades, elegir un avatar disponible, previsualizarlo y guardar cambios explícitamente sin crear vínculos duplicados." },
  { title: "Privacidad y condiciones visibles", description: "Las páginas de Términos de servicio y Política de privacidad están disponibles antes del inicio de sesión para explicar el uso de sesiones y proveedores." },
  { title: "Estado transparente", description: "Esta página reúne el pulso del sistema, las rutas públicas y el historial verificable de incidencias." },
  { title: "Mensajes de autenticación claros", description: "Los errores o cancelaciones de acceso se resuelven por proveedor y los resultados no identificados usan una descripción neutral." },
] as const;

export function getPageHref(page: SitePage, isAuthenticated: boolean) {
  return page.requiresSession && !isAuthenticated ? "/login" : page.path;
}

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

export type IncidentStatus = keyof typeof incidentLabels;
export type IncidentFilter = IncidentStatus | "all";

export function filterIncidents<T extends { status: IncidentStatus }>(incidents: readonly T[], filter: IncidentFilter) {
  return filter === "all" ? incidents : incidents.filter(incident => incident.status === filter);
}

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
  const auth = trpc.auth.me.useQuery();
  const [pageStatuses, setPageStatuses] = useState<Record<string, PageStatus>>({});
  const [incidentFilter, setIncidentFilter] = useState<IncidentFilter>("all");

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
  const incidents = status.data?.incidents ?? [];
  const filteredIncidents = filterIncidents(incidents, incidentFilter);
  const isAuthenticated = Boolean(auth.data);
  const hasIncident = components.some(component => component.status === "degraded");
  const overallLabel = status.isLoading ? "Comprobando" : hasIncident ? "Incidencia detectada" : "Todos los sistemas operativos";
  const pageStatus = status.data && !status.isError ? "operational" : "unknown";

  return (
    <div className="site-shell status-page">
      <a className="skip-link" href="#status-main">Saltar al contenido principal</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / STATUS 001</span><span>SEÑAL DE SERVICIO PÚBLICA</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><BrandMark /><span>Ruitzo<span>LIVE</span></span></a>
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
          {status.isLoading ? <div className="status-empty">Comprobando componentes…</div> : status.isError ? <div className="status-empty status-empty--error">No se pudo obtener el estado en este momento.</div> : <><div className="status-components">{components.map(component => <article className="status-component" key={component.id}><div className={`status-component__dot status-component__dot--${component.status}`} /><div><h3>{component.name}</h3><p>{component.detail}</p></div><strong>{statusLabels[component.status]}</strong></article>)}</div><p className="status-components__note">Autenticación verifica la configuración local necesaria para los accesos públicos. No consulta, muestra ni transmite datos de las cuentas.</p></>}
        </section>

        <section className="status-pages" aria-labelledby="pages-title">
          <div className="section-kicker"><span className="register-dot" /> 02 / MAPA DEL SITIO</div>
          <div className="status-section__heading"><h2 id="pages-title">Mapa del sitio</h2><span>Rutas monitorizadas</span></div>
          <div className="status-page-grid" role="list">
            {publicPages.map(page => { const currentPageStatus = pageStatuses[page.path] ?? pageStatus; const href = getPageHref(page, isAuthenticated); const accountRequiresLogin = page.requiresSession && !isAuthenticated; return <a className="status-page-row" href={href} key={page.path} role="listitem" aria-label={accountRequiresLogin ? "Cuenta — iniciar sesión para acceder" : undefined}><span className="status-page-row__index">{String(publicPages.indexOf(page) + 1).padStart(2, "0")}</span><span className="status-page-row__name"><strong>{page.name}</strong><small>{accountRequiresLogin ? "Inicia sesión para administrar el perfil" : page.description}</small></span><span className={`status-page-row__state status-page-row__state--${currentPageStatus}`}><span className={`status-component__dot status-component__dot--${currentPageStatus}`} />{statusLabels[currentPageStatus]}</span><ArrowUpRight size={16} /></a>; })}
          </div>
          <p className="status-pages__note">Cada celda enlaza con su ruta correspondiente. Cuenta es una sección protegida: abre el perfil con sesión activa y dirige a Inicio de sesión en caso contrario. Las rutas se comprueban por separado cada 30 segundos; si no puede verificarse, se muestra “Sin verificar”.</p>
        </section>

        <section className="status-news status-section" aria-labelledby="news-title">
          <div className="section-kicker"><span className="register-dot" /> 03 / NOVEDADES</div>
          <div className="status-section__heading"><h2 id="news-title"><Sparkles size={25} /> Novedades</h2><span>Incorporaciones recientes</span></div>
          <p className="status-news__intro">Estas son las mejoras recientes que ya están disponibles dentro de RuitzoLIVE.</p>
          <div className="status-news__grid">
            {siteNews.map((item, index) => <article className="status-news__item" key={item.title}><span className="status-news__index">{String(index + 1).padStart(2, "0")}</span><div><h3>{item.title}</h3><p>{item.description}</p></div></article>)}
          </div>
        </section>

        <section className="status-history" aria-labelledby="history-title">
          <div className="section-kicker"><span className="register-dot" /> 04 / HISTORIAL</div>
          <div className="status-section__heading status-history__heading"><div><h2 id="history-title"><History size={25} /> Incidencias</h2><span>Detalle, impacto y seguimiento</span></div><label className="status-history__filter"><span><SlidersHorizontal size={14} /> Filtrar por estado</span><select value={incidentFilter} onChange={event => setIncidentFilter(event.target.value as IncidentFilter)} aria-describedby="incident-filter-summary"><option value="all">Todos los estados</option>{Object.entries(incidentLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
          <p id="incident-filter-summary" className="status-history__summary">{incidents.length ? `${filteredIncidents.length} de ${incidents.length} incidencia${incidents.length === 1 ? "" : "s"} mostrada${filteredIncidents.length === 1 ? "" : "s"}.` : "No hay incidencias registradas."}</p>
          {incidents.length ? filteredIncidents.length ? <div className="incident-list">{filteredIncidents.map((incident, index) => <article className={`incident incident--${incident.status}`} key={incident.id}>
            <div className="incident__rail"><span className="incident__number">{String(index + 1).padStart(2, "0")}</span><span className="incident__marker" aria-hidden="true" /></div>
            <div className="incident__body"><div className="incident__topline"><p className="incident__date">{formatDate(incident.startedAt)}</p><span className={`incident__status incident__status--${incident.status}`}>{incidentLabels[incident.status]}</span></div><h3>{incident.title}</h3><div className="incident__meta"><span><small>Componente</small><strong>{incident.component}</strong></span><span><small>Duración</small><strong>{formatDuration(incident.startedAt, incident.resolvedAt)}</strong></span><span><small>Actualizado</small><strong>{incident.resolvedAt ? formatDate(incident.resolvedAt) : "En curso"}</strong></span></div><div className="incident__detail"><span className="incident__detail-label">Detalle del problema</span><p>{incident.description || "Sin descripción adicional."}</p></div></div>
          </article>)}</div> : <div className="status-empty status-empty--quiet status-empty--filtered"><SlidersHorizontal size={20} /><p>No hay incidencias con el estado «{incidentLabels[incidentFilter as IncidentStatus]}».</p><small>Elige «Todos los estados» para volver a ver el historial completo.</small></div> : <div className="status-empty status-empty--quiet"><History size={20} /><p>Aún no hay incidencias registradas en el historial.</p><small>Los eventos se mostrarán aquí cuando exista un registro verificable.</small></div>}
        </section>

        <section className="status-report status-resolved" aria-labelledby="resolved-title">
          <div className="section-kicker"><span className="register-dot" /> 05 / RESUELTO</div>
          <div className="status-section__heading"><h2 id="resolved-title">Resuelto</h2><span>Mejoras ya finalizadas</span></div>
          <p className="status-report__intro">Las siguientes mejoras ya fueron aplicadas y se mantienen como parte del funcionamiento actual del sitio.</p>
          <div className="status-report__grid">
            {siteResolved.map((correction, index) => <article className="status-report__item" key={correction.title}><span className="status-report__index">{String(index + 1).padStart(2, "0")}</span><CheckCircle2 size={18} /><div><h3>{correction.title}</h3><p>{correction.description}</p></div></article>)}
          </div>
        </section>

      </main>
      <SiteFooter description="Transparencia para un archivo siempre vivo." />
    </div>
  );
}

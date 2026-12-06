import SiteFooter from "@/components/SiteFooter";
import { ArrowUpRight, CheckCircle2, Clock3, History, ListFilter, RefreshCw, SlidersHorizontal, Sparkles, TriangleAlert } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { trpc } from "@/lib/trpc";

const statusLabels = {
  operational: "Operativo",
  degraded: "Con algunas fallas",
  unavailable: "No disponible",
  unknown: "No comprobado",
} as const;

export type SitePage = {
  name: string;
  path: string;
  description: string;
  requiresSession?: boolean;
};

export const publicPages: readonly SitePage[] = [
  { name: "Archivo", path: "/", description: "Portada y archivo editorial" },
  { name: "Sobre Ruitzo", path: "/acercaderuitzo", description: "Manifiesto y contexto del archivo" },
  { name: "Blog", path: "/blog", description: "Publicaciones públicas de Blogger" },
  { name: "Comunidad", path: "/comunidad", description: "Comentarios públicos de la comunidad" },
  { name: "Reportes", path: "/reportes", description: "Formulario privado para denunciar contenido" },
  { name: "Listening", path: "/ruitzolistening", description: "Lo que Ruitzo escucha" },
  { name: "Playlists", path: "/playlistbyruitzomusic", description: "Curaduría musical de Spotify" },
  { name: "Media", path: "/media", description: "Contenido en construcción" },
  { name: "Redes", path: "/redes", description: "Alternativas de presencia social" },
  { name: "Cuenta", path: "/cuenta", description: "Perfil y cuentas vinculadas", requiresSession: true },
  { name: "Estado", path: "/estado", description: "Salud e incidencias del sitio" },
] as const;

export const siteNews = [
  { title: "Hilos de conversación en Comunidad", description: "Las personas autenticadas pueden responder a comentarios desde un botón visible, consultar el total de respuestas junto a cada hilo y seguir respuestas anidadas con una jerarquía visual clara." },
  { title: "Gestión de comentarios propios", description: "Las personas autenticadas ahora pueden editar o eliminar sus propios comentarios desde Comunidad. El servidor verifica la propiedad en cada operación y no permite modificar publicaciones ajenas." },
  { title: "Comunidad de RuitzoLIVE", description: "Se añadió un espacio público para leer comentarios y participar con una cuenta autenticada. Las publicaciones muestran solo el nombre visible, avatar, texto y fecha, sin exponer datos privados." },
  { title: "Acceso público con Kick", description: "Kick ya está disponible para iniciar sesión y vincularse a una cuenta existente. El acceso usa la autorización oficial, solicita únicamente user:read y protege el intercambio con PKCE; no se piden permisos de chat, moderación ni retransmisión." },
  { title: "Blog público de Blogger", description: "Se añadió una página exclusiva para las publicaciones públicas de RuitzoLIVE en Blogger, conservando el enlace original de cada entrada y un feed Atom compatible." },
  { title: "Registro público de Spotify", description: "Playlist by Ruitzo conserva el perfil exacto y registra únicamente playlists marcadas como públicas. Si Spotify falla temporalmente, usa el último registro público verificado sin mezclar datos privados o colaborativos." },
  { title: "Avatar Discord con decoración oficial", description: "La cuenta puede actualizar su foto desde Discord mediante una reautorización explícita. Si Discord entrega una decoración oficial verificable, se muestra junto al avatar; si no, se conserva la foto estándar." },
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

export const reportCategoryLabels = {
  structure: "Sitio y navegación",
  community: "Comunidad y conexiones",
  accounts: "Cuentas y acceso",
  media: "Media y contenido",
  reliability: "Fiabilidad y estado",
  identity: "Identidad y apariencia",
} as const;

export const reportStateLabels = {
  available: "Disponible",
  resolved: "Resuelto",
  limited: "Alcance limitado",
} as const;

export type ReportCategory = keyof typeof reportCategoryLabels;
export type ReportState = keyof typeof reportStateLabels;
export type ReportFilter<T extends string> = T | "all";

export type StatusReportItem = {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  state: ReportState;
};

export const statusReportItems: readonly StatusReportItem[] = [
  { id: "community-comment-management", title: "Edición, eliminación e hilos", description: "Las personas autenticadas pueden editar o eliminar sus propios comentarios y responder dentro de hilos anidados. Cada mutación verifica en la base de datos el identificador de la persona propietaria o el comentario padre antes de aplicar el cambio.", category: "community", state: "available" },
  { id: "kick-auth", title: "Acceso y vinculación con Kick", description: "Kick está disponible como método público de inicio de sesión y como proveedor vinculable. Usa el flujo oficial con PKCE, solicita únicamente user:read, conserva el avatar disponible y rechaza identidades que ya pertenezcan a otra cuenta.", category: "accounts", state: "available" },
  { id: "blogger-archive", title: "Blog y feed Atom de Blogger", description: "La ruta /blog muestra únicamente publicaciones públicas del feed oficial de Blogger. /feeds/posts/default y /atom.xml mantienen compatibilidad con lectores Atom antiguos.", category: "media", state: "available" },
  { id: "spotify-playlists", title: "Playlists públicas de Spotify", description: "La página conserva el perfil objetivo y registra exclusivamente playlists con public=true. El catálogo se pagina y guarda un respaldo público verificado para degradaciones temporales de Spotify; no se muestran datos privados ni colaborativos.", category: "media", state: "limited" },
  { id: "responsive-navigation", title: "Navegación responsive", description: "El menú móvil, los objetivos táctiles, la búsqueda y la jerarquía del hero se ajustaron para teléfonos sin cortes ni desplazamiento horizontal.", category: "structure", state: "resolved" },
  { id: "routes-and-footer", title: "Rutas y footer consolidados", description: "Las rutas públicas, los textos legales, el footer global, los enlaces sociales y el contador retro quedaron integrados con salidas claras desde cada sección.", category: "structure", state: "available" },
  { id: "status-observability", title: "Estado y mapa de rutas", description: "La página Estado comprueba componentes y rutas públicas, conserva un historial de incidencias y muestra el resultado sin exponer datos de cuentas.", category: "reliability", state: "available" },
  { id: "organic-visitor-counter", title: "Contador de visitas orgánicas", description: "El registro de visitas se reinició y se protegió contra recargas, renders repetidos, polling y navegación interna para evitar inflación artificial.", category: "reliability", state: "resolved" },
  { id: "notifications", title: "Avisos de contenido nuevo", description: "Las notificaciones públicas tienen estados de lectura, carga y error, y están disponibles para visitantes y personas con sesión.", category: "community", state: "available" },
  { id: "social-hub", title: "Hub de redes y alternativas", description: "Redes reúne las alternativas de presencia social y destaca guns.lol como acceso principal, manteniendo enlaces equivalentes de respaldo.", category: "community", state: "available" },
  { id: "social-counters", title: "Contadores sociales públicos", description: "Las métricas visibles usan integraciones públicas con estados de disponibilidad y fallos controlados; no se presentan cifras inventadas.", category: "community", state: "available" },
  { id: "listening", title: "Listening y archivo musical", description: "La sección de escucha conserva el widget de Last.fm, sus estadísticas y los filtros disponibles para consultar actividad musical.", category: "media", state: "available" },
  { id: "google-discord-auth", title: "Acceso social público", description: "Google, Discord y Twitch cuentan con inicio de sesión y vinculación protegidos mediante callbacks, estados de carga, errores y validaciones de identidad.", category: "accounts", state: "available" },
  { id: "account-linking", title: "Vinculación y gestión de cuenta", description: "La primera identidad pública puede ser principal; las identidades ya vinculadas se rechazan, y la cuenta permite cerrar sesión, editar el perfil y eliminarse de forma explícita.", category: "accounts", state: "available" },
  { id: "profile-avatars", title: "Avatares y perfil", description: "El perfil admite fuentes disponibles de Google, Discord, Twitch, Gravatar o imagen personalizada, con vista previa y guardado explícito.", category: "accounts", state: "available" },
  { id: "discord-avatar-decoration", title: "Avatar Discord actualizable", description: "Discord puede seleccionarse como avatar principal y actualizarse mediante reautorización. La decoración se utiliza solo cuando el proveedor la entrega con un asset válido; de lo contrario se mantiene la foto base sin ornamento.", category: "accounts", state: "available" },
  { id: "gravatar-refresh", title: "Actualización de Gravatar", description: "Gravatar revalida la disponibilidad de la imagen, versiona su URL para evitar caché obsoleta y sincroniza el avatar de la cabecera tras guardar.", category: "accounts", state: "resolved" },
  { id: "x-auth-limited", title: "Acceso con X retirado de forma controlada", description: "El acceso con X quedó fuera de los métodos públicos tras una incidencia persistente de identidad; Google, Discord y Twitch continúan disponibles.", category: "accounts", state: "limited" },
  { id: "appearance", title: "Apariencia persistente", description: "El sitio ofrece modo claro u oscuro y paleta HEX personalizada, aplicados de forma consistente en las superficies compartidas.", category: "identity", state: "available" },
  { id: "brand-and-home", title: "Marca y portada revisadas", description: "La marca prioriza su carga y mantiene un fallback visible; la portada actualiza el acceso a Media y evita cortes internos del titular principal.", category: "identity", state: "resolved" },
  { id: "media-archive", title: "Archivo multimedia por plataforma", description: "Media separa Instagram, TikTok y YouTube, conserva títulos, fechas disponibles, orden cronológico, skeletons y enlaces directos de recuperación.", category: "media", state: "available" },
  { id: "reel-overlay", title: "Reel de Instagram sin control superpuesto", description: "El Reel afectado usa una miniatura pública verificada y acceso directo para evitar que un control interno de Instagram cubra el metraje.", category: "media", state: "resolved" },
  { id: "external-embeds", title: "Embeds externos con recuperación", description: "Los reproductores y contadores externos disponen de carga visible y rutas directas o estados alternativos cuando el proveedor no responde.", category: "reliability", state: "available" },
  { id: "advanced-twitch-scope", title: "Módulo avanzado de Twitch", description: "El reproductor, el catálogo de emotes y métricas avanzadas de Twitch siguen fuera del alcance actual; el sitio conserva los accesos e integraciones ya verificadas.", category: "community", state: "limited" },
] as const;

export function filterStatusReport<T extends Pick<StatusReportItem, "category" | "state">>(items: readonly T[], category: ReportFilter<ReportCategory>, state: ReportFilter<ReportState>) {
  return items.filter(item => (category === "all" || item.category === category) && (state === "all" || item.state === state));
}

export type ManualRefreshState = "idle" | "refreshing" | "done" | "error";

export function getManualRefreshMessage(state: ManualRefreshState) {
  if (state === "refreshing") return "Comprobando todos los servicios…";
  if (state === "done") return "Información actualizada.";
  if (state === "error") return "No se pudo actualizar. Inténtalo de nuevo en unos segundos.";
  return "";
}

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
  const utils = trpc.useUtils();
  const refreshStatus = trpc.site.refreshStatus.useMutation();
  const [pageStatuses, setPageStatuses] = useState<Record<string, PageStatus>>({});
  const [manualRefresh, setManualRefresh] = useState<ManualRefreshState>("idle");
  const mountedRef = useRef(true);
  const [incidentFilter, setIncidentFilter] = useState<IncidentFilter>("all");
  const [reportCategoryFilter, setReportCategoryFilter] = useState<ReportFilter<ReportCategory>>("all");
  const [reportStateFilter, setReportStateFilter] = useState<ReportFilter<ReportState>>("all");

  useEffect(() => {
    document.title = "Estado del sitio — RuitzoLIVE";
  }, []);

  const checkPages = useCallback(async (signal?: AbortSignal) => {
    const results = await Promise.all(publicPages.map(async page => {
      try {
        const response = await fetch(page.path, { method: "GET", cache: "no-store", headers: { Accept: "text/html" }, signal });
        return [page.path, getPageStatus(response.status, response.ok)] as const;
      } catch {
        return [page.path, "unknown"] as const;
      }
    }));
    if (mountedRef.current && !signal?.aborted) setPageStatuses(Object.fromEntries(results));
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const controller = new AbortController();
    void checkPages(controller.signal);
    const interval = window.setInterval(() => void checkPages(controller.signal), 30_000);
    return () => { mountedRef.current = false; controller.abort(); window.clearInterval(interval); };
  }, [checkPages]);

  useEffect(() => {
    if (manualRefresh !== "done" && manualRefresh !== "error") return;
    const timeout = window.setTimeout(() => setManualRefresh("idle"), 4_000);
    return () => window.clearTimeout(timeout);
  }, [manualRefresh]);

  const handleManualRefresh = async () => {
    if (manualRefresh === "refreshing") return;
    setManualRefresh("refreshing");
    try {
      const [fresh] = await Promise.all([refreshStatus.mutateAsync(), checkPages()]);
      utils.site.status.setData(undefined, fresh);
      if (mountedRef.current) setManualRefresh("done");
    } catch {
      if (mountedRef.current) setManualRefresh("error");
    }
  };
  const isRefreshing = manualRefresh === "refreshing";

  const components = status.data?.components ?? [];
  const incidents = status.data?.incidents ?? [];
  const filteredIncidents = filterIncidents(incidents, incidentFilter);
  const filteredStatusReport = filterStatusReport(statusReportItems, reportCategoryFilter, reportStateFilter);
  const isAuthenticated = Boolean(auth.data);
  const hasIncident = components.some(component => component.status === "degraded" || component.status === "unavailable");
  const overallLabel = status.isLoading ? "Comprobando" : hasIncident ? "Hay un problema" : "Todo funciona correctamente";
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
            <p>Una revisión sencilla de los servicios que mantienen vivo el archivo. Esta página se actualiza automáticamente cada 30 segundos.</p>
          </div>
          <div className={`status-hero__signal ${hasIncident ? "is-degraded" : ""}`}>
            {hasIncident ? <TriangleAlert size={28} /> : <CheckCircle2 size={28} />}
            <strong>{overallLabel}</strong>
            <span>{status.data ? `Última comprobación: ${formatDate(status.data.checkedAt)}` : "Conectando con la señal…"}</span>
          </div>
        </section>

        <section className="status-section" aria-labelledby="components-title">
          <div className="section-kicker"><span className="register-dot" /> 01 / SERVICIOS</div>
          <div className="status-section__heading"><h2 id="components-title">Disponibilidad</h2><div className="status-refresh-group"><span className="status-refresh"><Clock3 size={14} /> Se actualiza cada 30 s</span><button type="button" className={`status-refresh-button${isRefreshing ? " is-refreshing" : ""}`} onClick={handleManualRefresh} disabled={isRefreshing} aria-busy={isRefreshing} aria-describedby="status-refresh-feedback"><RefreshCw size={15} aria-hidden="true" />{isRefreshing ? "Actualizando…" : "Actualizar ahora"}</button></div></div><p id="status-refresh-feedback" className={`status-refresh-feedback status-refresh-feedback--${manualRefresh}`} role="status" aria-live="polite">{getManualRefreshMessage(manualRefresh)}</p>
          {status.isLoading ? <div className="status-empty">Comprobando servicios…</div> : status.isError ? <div className="status-empty status-empty--error">No se pudo obtener el estado en este momento.</div> : <><div className="status-components">{components.map(component => <article className="status-component" key={component.id}><div className={`status-component__dot status-component__dot--${component.status}`} /><div><h3>{component.name}</h3><p>{component.detail}</p></div><strong>{statusLabels[component.status]}</strong></article>)}</div><p className="status-components__note">Solo mostramos si un servicio está disponible o presenta problemas. No consultamos, mostramos ni transmitimos datos de las cuentas.</p></>}
        </section>

        <section className="status-pages" aria-labelledby="pages-title">
          <div className="section-kicker"><span className="register-dot" /> 02 / MAPA DEL SITIO</div>
          <div className="status-section__heading"><h2 id="pages-title">Mapa del sitio</h2><span>Rutas monitorizadas</span></div>
          <div className="status-page-grid" role="list">
            {publicPages.map(page => { const currentPageStatus = pageStatuses[page.path] ?? pageStatus; const href = getPageHref(page, isAuthenticated); const accountRequiresLogin = page.requiresSession && !isAuthenticated; return <a className="status-page-row" href={href} key={page.path} role="listitem" aria-label={accountRequiresLogin ? "Cuenta — iniciar sesión para acceder" : undefined}><span className="status-page-row__index">{String(publicPages.indexOf(page) + 1).padStart(2, "0")}</span><span className="status-page-row__name"><strong>{page.name}</strong><small>{accountRequiresLogin ? "Inicia sesión para administrar el perfil" : page.description}</small></span><span className={`status-page-row__state status-page-row__state--${currentPageStatus}`}><span className={`status-component__dot status-component__dot--${currentPageStatus}`} />{statusLabels[currentPageStatus]}</span><ArrowUpRight size={16} /></a>; })}
          </div>
          <p className="status-pages__note">Cada celda enlaza con su ruta correspondiente. Cuenta es una sección protegida: abre el perfil con sesión activa y dirige a Inicio de sesión en caso contrario. Las rutas se revisan por separado cada 30 segundos; si no puede comprobarse una, se muestra “No comprobado”.</p>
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

        <section className="status-worklog" aria-labelledby="worklog-title">
          <div className="section-kicker"><span className="register-dot" /> 06 / REPORTE CONSOLIDADO</div>
          <div className="status-section__heading status-worklog__heading"><div><h2 id="worklog-title"><ListFilter size={25} /> Historial de trabajo</h2><span>Mejoras, correcciones y alcance vigente</span></div><div className="status-worklog__filters"><label className="status-history__filter"><span><SlidersHorizontal size={14} /> Filtrar por área</span><select value={reportCategoryFilter} onChange={event => setReportCategoryFilter(event.target.value as ReportFilter<ReportCategory>)} aria-describedby="worklog-filter-summary"><option value="all">Todas las áreas</option>{Object.entries(reportCategoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="status-history__filter"><span><SlidersHorizontal size={14} /> Filtrar por estado</span><select value={reportStateFilter} onChange={event => setReportStateFilter(event.target.value as ReportFilter<ReportState>)} aria-describedby="worklog-filter-summary"><option value="all">Todos los estados</option>{Object.entries(reportStateLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div></div>
          <p id="worklog-filter-summary" className="status-worklog__summary" aria-live="polite">{filteredStatusReport.length} de {statusReportItems.length} registros mostrados. El reporte agrupa tareas relacionadas y conserva los límites vigentes cuando una función no está disponible.</p>
          {filteredStatusReport.length ? <div className="status-worklog__grid">{filteredStatusReport.map((item, index) => <article className={`status-worklog__item status-worklog__item--${item.state}`} key={item.id}><span className="status-worklog__index">{String(index + 1).padStart(2, "0")}</span><div className="status-worklog__topline"><span>{reportCategoryLabels[item.category]}</span><strong>{reportStateLabels[item.state]}</strong></div><h3>{item.title}</h3><p>{item.description}</p></article>)}</div> : <div className="status-empty status-empty--quiet status-empty--filtered"><ListFilter size={20} /><p>No hay registros para esta combinación de filtros.</p><small>Elige «Todas las áreas» y «Todos los estados» para recuperar el reporte completo.</small></div>}
        </section>

      </main>
      <SiteFooter description="Transparencia para un archivo siempre vivo." />
    </div>
  );
}

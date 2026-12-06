import { ArrowUpRight, Bell, Check, CheckCheck, MessageCircle, AtSign } from "lucide-react";
import React from "react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import BrandMark from "@/components/BrandMark";
import SiteFooter from "@/components/SiteFooter";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";

type NotificationFilter = "all" | "unread" | "reply" | "mention";

function formatNotificationDate(value: Date | string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function actorName(actor: { nickname: string | null; displayName: string | null; name: string | null }) {
  return actor.nickname || actor.displayName || actor.name || "Alguien de la comunidad";
}

export default function Notifications() {
  const { user, loading, isAuthenticated } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/login" });
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const notifications = trpc.community.notifications.useQuery(undefined, { enabled: Boolean(user) && isAuthenticated, retry: false });
  const utils = trpc.useUtils();
  const markOne = trpc.community.markNotificationRead.useMutation({
    onSuccess: () => utils.community.notifications.invalidate(),
  });
  const markAll = trpc.community.markNotificationsRead.useMutation({
    onSuccess: () => utils.community.notifications.invalidate(),
  });

  useEffect(() => {
    document.title = "Notificaciones — RuitzoLIVE";
  }, []);

  const visibleNotifications = useMemo(() => {
    const items = notifications.data ?? [];
    return items.filter(item => {
      if (filter === "unread") return !item.readAt;
      if (filter === "reply" || filter === "mention") return item.type === filter;
      return true;
    });
  }, [filter, notifications.data]);
  const unreadCount = notifications.data?.filter(item => !item.readAt).length ?? 0;

  if (loading || !isAuthenticated) {
    return <div className="site-shell notifications-page"><main className="notifications-state" role="status">Comprobando tu sesión…</main></div>;
  }

  return <div className="site-shell notifications-page">
    <a className="skip-link" href="#notifications-main">Saltar a las notificaciones</a>
    <header className="masthead">
      <div className="masthead__utility"><span>RUITZO LIVE / NOTIFICACIONES 001</span><span>AVISOS DE TU COMUNIDAD</span></div>
      <div className="masthead__main">
        <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><BrandMark /><span>Ruitzo<span>LIVE</span></span></a>
        <nav className="masthead__nav masthead__nav--static" aria-label="Navegación principal"><a href="/">Archivo</a><a href="/blog">Blog</a><a href="/media">Media</a><a href="/comunidad">Comunidad</a><a className="is-active" href="/notificaciones" aria-current="page">Avisos</a></nav>
        <a className="masthead__cta" href="/comunidad">Volver a comunidad <ArrowUpRight size={16} /></a>
      </div>
    </header>

    <main id="notifications-main" className="notifications-main">
      <section className="notifications-hero" aria-labelledby="notifications-title">
        <div><p className="section-kicker"><span className="register-dot" /> RUITZO / CENTRO PERSONAL</p><h1 id="notifications-title">Tus<br /><em>avisos.</em></h1><p>Aquí aparecen las respuestas y menciones que recibes en la conversación. Puedes abrir cada una sin marcar las demás.</p></div>
        <div className="notifications-hero__mark" aria-hidden="true"><Bell size={54} /><span>{unreadCount.toString().padStart(2, "0")} NUEVAS</span></div>
      </section>

      <section className="notifications-content" aria-labelledby="notifications-list-title">
        <div className="notifications-toolbar">
          <div><p className="section-kicker"><span className="register-dot" /> ACTIVIDAD RECIENTE</p><h2 id="notifications-list-title">Centro de notificaciones</h2></div>
          {unreadCount > 0 && <button type="button" className="notifications-mark-all" onClick={() => markAll.mutate()} disabled={markAll.isPending}><CheckCheck size={16} /> {markAll.isPending ? "Marcando…" : "Marcar todas como leídas"}</button>}
        </div>
        <div className="notifications-filters" role="tablist" aria-label="Filtrar notificaciones">
          {([ ["all", "Todas"], ["unread", "No leídas"], ["reply", "Respuestas"], ["mention", "Menciones"] ] as const).map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={filter === value} className={filter === value ? "is-active" : ""} onClick={() => setFilter(value)}>{label}{value === "unread" && unreadCount > 0 ? ` (${unreadCount})` : ""}</button>)}
        </div>

        {notifications.isLoading && <div className="notifications-state" role="status">Cargando tus notificaciones…</div>}
        {notifications.isError && <div className="notifications-state notifications-state--error" role="alert">No se pudieron cargar tus notificaciones. Inténtalo de nuevo más tarde.</div>}
        {!notifications.isLoading && !notifications.isError && visibleNotifications.length === 0 && <div className="notifications-empty"><Bell size={24} /><div><strong>{notifications.data?.length ? "No hay avisos en este filtro." : "Todavía no tienes notificaciones."}</strong><p>{notifications.data?.length ? "Prueba con otra categoría para ver tu actividad." : "Cuando alguien responda o te mencione en la comunidad, aparecerá aquí."}</p></div></div>}

        <div className="notifications-list" aria-live="polite">
          {visibleNotifications.map(item => {
            const isUnread = !item.readAt;
            const Icon = item.type === "reply" ? MessageCircle : AtSign;
            return <article key={item.id} className={`notification-card${isUnread ? " is-unread" : " is-read"}`}>
              <div className="notification-card__icon" aria-hidden="true"><Icon size={18} /></div>
              <div className="notification-card__body">
                <div className="notification-card__meta"><span>{item.type === "reply" ? "Respuesta" : "Mención"}</span><time dateTime={new Date(item.createdAt).toISOString()}>{formatNotificationDate(item.createdAt)}</time></div>
                <h3>{item.type === "reply" ? `${actorName(item.actor)} respondió a tu comentario` : `${actorName(item.actor)} te mencionó en un comentario`}</h3>
                <p>{item.bodyPreview}</p>
                <div className="notification-card__actions">
                  <Link href={`/comunidad#comment-${item.commentId}`} onClick={() => { if (isUnread) markOne.mutate({ id: item.id }); }}><MessageCircle size={14} /> Abrir comentario <ArrowUpRight size={13} /></Link>
                  {isUnread && <button type="button" onClick={() => markOne.mutate({ id: item.id })} disabled={markOne.isPending}><Check size={14} /> Marcar como leída</button>}
                </div>
              </div>
              {isUnread && <span className="notification-card__dot" aria-label="No leída" title="No leída" />}
            </article>;
          })}
        </div>
      </section>
    </main>
    <SiteFooter description="Tus conversaciones, en un solo lugar." backHref="/comunidad" backLabel="Volver a comunidad ↑" />
  </div>;
}

import { ArrowUpRight, MessageCircle, UserRound } from "lucide-react";
import { useEffect } from "react";
import { useRoute } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import BrandMark from "@/components/BrandMark";
import SiteFooter from "@/components/SiteFooter";
import { trpc } from "@/lib/trpc";

function displayName(profile: { nickname: string | null; displayName: string | null; name: string | null }) {
  return profile.nickname || profile.displayName || profile.name || "Miembro de la comunidad";
}

function dateLabel(value: Date | string) {
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" }).format(new Date(value));
}

export default function UserProfile() {
  const [, params] = useRoute("/user/:handle");
  const handle = params?.handle ?? "";
  const { user } = useAuth();
  const profile = trpc.community.profile.useQuery({ userId: handle }, { enabled: Boolean(handle), retry: false });
  useEffect(() => { document.title = profile.data ? `${displayName(profile.data.profile)} — RuitzoLIVE` : "Perfil de comunidad — RuitzoLIVE"; }, [profile.data]);
  const comments = profile.data?.comments ?? [];
  return <div className="site-shell user-profile-page">
    <header className="masthead"><div className="masthead__utility"><span>RUITZO LIVE / PERFIL 001</span><span>HISTORIAL PÚBLICO DE COMENTARIOS</span></div><div className="masthead__main"><a href="/" className="brand" aria-label="RuitzoLIVE inicio"><BrandMark /><span>Ruitzo<span>LIVE</span></span></a><nav className="masthead__nav masthead__nav--static" aria-label="Navegación principal"><a href="/comunidad">Comunidad</a><a className="is-active" href={`/user/${encodeURIComponent(handle)}`} aria-current="page">Perfil</a><a href="/estado">Estado</a></nav><a className="masthead__cta" href="/comunidad">Volver a comunidad <ArrowUpRight size={16} /></a></div></header>
    <main id="user-profile-main">
      {profile.isLoading && <div className="user-profile-state" role="status">Cargando perfil…</div>}
      {profile.isError && <div className="user-profile-state user-profile-state--error" role="alert">No se pudo cargar este perfil.</div>}
      {!profile.isLoading && !profile.isError && !profile.data && <div className="user-profile-state"><h1>Perfil no encontrado</h1><p>Este perfil no existe o ya no está disponible.</p><a className="button button--lime" href="/comunidad">Ir a comunidad <ArrowUpRight size={16} /></a></div>}
      {profile.data && <><section className="user-profile-hero" aria-labelledby="user-profile-title"><div className="user-profile-avatar">{profile.data.profile.avatarUrl ? <img src={profile.data.profile.avatarUrl} alt="" /> : <UserRound size={42} />}</div><div><p className="section-kicker"><span className="register-dot" /> RUITZO / PERFIL PÚBLICO</p><h1 id="user-profile-title">{displayName(profile.data.profile)}</h1><p>Miembro desde {dateLabel(profile.data.profile.createdAt)} · {comments.length} comentario{comments.length === 1 ? "" : "s"}</p>{user?.id === profile.data.profile.id && <a className="user-profile-edit" href="/cuenta">Editar mi perfil <ArrowUpRight size={15} /></a>}</div></section><section className="user-profile-history" aria-labelledby="user-history-title"><div className="section-kicker"><span className="register-dot" /> HISTORIAL</div><h2 id="user-history-title">Comentarios publicados.</h2>{comments.length === 0 ? <div className="user-profile-empty"><MessageCircle size={24} /><p>Este perfil todavía no tiene comentarios públicos.</p></div> : <div className="user-profile-comments">{comments.map(comment => <article className="user-profile-comment" id={`comment-${comment.id}`} key={comment.id}><div className="user-profile-comment__meta"><time dateTime={new Date(comment.createdAt).toISOString()}>{dateLabel(comment.createdAt)}</time>{comment.parentId ? <span>Respuesta en un hilo</span> : <span>Comentario</span>}</div><p>{comment.body}</p><a href={`/comunidad#comment-${comment.id}`}>Ver en comunidad <ArrowUpRight size={14} /></a></article>)}</div>}</section></>}
    </main><SiteFooter description="Perfiles públicos, sin datos privados." /></div>;
}

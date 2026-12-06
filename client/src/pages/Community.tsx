import React, { useEffect, useState } from "react";
import { ArrowUpRight, MessageCircle, Send, UserRound } from "lucide-react";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import BrandMark from "@/components/BrandMark";
import SiteFooter from "@/components/SiteFooter";
import { trpc } from "@/lib/trpc";

function formatCommentDate(value: Date | string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function getAuthorName(author: { displayName: string | null; nickname: string | null; name: string | null }) {
  return author.nickname || author.displayName || author.name || "Miembro de la comunidad";
}

export default function Community() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const comments = trpc.community.comments.useQuery();
  const utils = trpc.useUtils();
  const addComment = trpc.community.addComment.useMutation({
    onSuccess: async () => {
      setBody("");
      setFeedback({ type: "success", text: "Comentario publicado en la comunidad." });
      await utils.community.comments.invalidate();
    },
    onError: error => setFeedback({ type: "error", text: error.message || "No se pudo publicar el comentario." }),
  });
  const [body, setBody] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    document.title = "Comunidad — RuitzoLIVE";
  }, []);

  const submitComment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    addComment.mutate({ body });
  };

  return (
    <div className="site-shell community-page">
      <a className="skip-link" href="#community-main">Saltar a la comunidad</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / COMUNIDAD 001</span><span>CONVERSACIONES DEL ARCHIVO</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><BrandMark /><span>Ruitzo<span>LIVE</span></span></a>
          <nav className="masthead__nav masthead__nav--static" aria-label="Navegación principal">
            <a href="/">Archivo</a><a href="/blog">Blog</a><a href="/media">Media</a><a href="/redes">Redes</a><a className="is-active" href="/comunidad" aria-current="page">Comunidad</a>
          </nav>
          <a className="masthead__cta" href="/">Volver al archivo <ArrowUpRight size={16} /></a>
        </div>
      </header>

      <main id="community-main">
        <section className="community-hero" aria-labelledby="community-title">
          <div>
            <p className="section-kicker"><span className="register-dot" /> RUITZO / CONVERSACIÓN ABIERTA</p>
            <h1 id="community-title">La comunidad<br /><em>comenta.</em></h1>
            <p>Un espacio para reaccionar al archivo, compartir contexto y dejar una opinión. La lectura es pública; para publicar necesitas una sesión activa.</p>
          </div>
          <div className="community-hero__mark" aria-hidden="true"><MessageCircle size={54} /><span>CHAT<br />001</span></div>
        </section>

        <section className="community-section" aria-labelledby="community-feed-title">
          <div className="community-section__heading">
            <div><p className="section-kicker"><span className="register-dot" /> MENSAJES RECIENTES</p><h2 id="community-feed-title">Lo que dice el archivo</h2></div>
            <span className="community-count">{comments.data?.length ?? 0} comentarios</span>
          </div>

          {comments.isLoading && <div className="community-state" role="status">Cargando conversación…</div>}
          {comments.isError && <div className="community-state community-state--error" role="alert">No se pudo cargar la conversación. Inténtalo de nuevo más tarde.</div>}
          {comments.data?.length === 0 && <div className="community-state">Todavía no hay comentarios. Sé la primera persona en abrir la conversación.</div>}
          {comments.data && comments.data.length > 0 && (
            <div className="community-list">
              {comments.data.map(comment => (
                <article className="community-comment" key={comment.id}>
                  <div className="community-comment__avatar">
                    {comment.author.avatarUrl ? <img src={comment.author.avatarUrl} alt="" /> : <UserRound size={20} aria-hidden="true" />}
                  </div>
                  <div className="community-comment__body">
                    <div className="community-comment__meta"><strong>{getAuthorName(comment.author)}</strong><time dateTime={new Date(comment.createdAt).toISOString()}>{formatCommentDate(comment.createdAt)}</time></div>
                    <p>{comment.body}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="community-compose" aria-labelledby="community-compose-title">
          <div className="community-compose__intro">
            <p className="section-kicker"><span className="register-dot" /> PARTICIPA</p>
            <h2 id="community-compose-title">Deja tu marca.</h2>
            <p>Tu comentario se publica con el nombre y avatar de tu perfil activo. No se permiten HTML ni scripts: el texto se muestra como texto plano.</p>
          </div>
          {authLoading ? <div className="community-state" role="status">Comprobando tu sesión…</div> : isAuthenticated ? (
            <form className="community-form" onSubmit={submitComment}>
              <label htmlFor="community-comment">Comentario</label>
              <textarea id="community-comment" value={body} onChange={event => setBody(event.target.value)} maxLength={1000} placeholder="¿Qué te dejó este archivo?" required />
              <div className="community-form__footer"><span>{body.length}/1000</span><button className="button button--lime" type="submit" disabled={addComment.isPending || !body.trim()}>{addComment.isPending ? "Publicando…" : "Publicar comentario"} <Send size={16} /></button></div>
              {feedback && <p className={`community-feedback community-feedback--${feedback.type}`} role={feedback.type === "error" ? "alert" : "status"}>{feedback.text}</p>}
            </form>
          ) : (
            <div className="community-login-prompt"><p>Inicia sesión con cualquiera de los métodos disponibles para participar.</p><button className="button button--lime" type="button" onClick={() => startLogin()}>Iniciar sesión <ArrowUpRight size={16} /></button></div>
          )}
        </section>
      </main>
      <SiteFooter description="El archivo también conversa." />
    </div>
  );
}

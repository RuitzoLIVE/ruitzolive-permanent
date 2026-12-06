import React, { useEffect, useState } from "react";
import { ArrowUpRight, CheckCircle2, Flag, Send } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import SiteFooter from "@/components/SiteFooter";
import { navigateToLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

export default function Reports() {
  const { isAuthenticated, loading } = useAuth();
  const [commentId, setCommentId] = useState(() => new URLSearchParams(window.location.search).get("comment") ?? "");
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const report = trpc.community.report.useMutation({ onSuccess: () => { setMessage("La denuncia fue recibida. Gracias por ayudar a mantener la comunidad."); setDetails(""); }, onError: error => setMessage(error.message || "No se pudo enviar la denuncia.") });
  useEffect(() => { document.title = "Reportar contenido — RuitzoLIVE"; }, []);
  return <div className="site-shell reports-page">
    <header className="masthead"><div className="masthead__utility"><span>RUITZO LIVE / REPORTES 001</span><span>AYUDA A CUIDAR LA CONVERSACIÓN</span></div><div className="masthead__main"><a href="/" className="brand" aria-label="RuitzoLIVE inicio"><BrandMark /><span>Ruitzo<span>LIVE</span></span></a><nav className="masthead__nav masthead__nav--static" aria-label="Navegación principal"><a href="/comunidad">Comunidad</a><a className="is-active" href="/reportes" aria-current="page">Reportes</a><a href="/estado">Estado</a></nav><a className="masthead__cta" href="/comunidad">Volver a comunidad <ArrowUpRight size={16} /></a></div></header>
    <main className="reports-main"><section className="reports-hero"><div><p className="section-kicker"><span className="register-dot" /> RUITZO / MODERACIÓN</p><h1>Reportar<br /><em>contenido.</em></h1><p>Usa este formulario para avisar sobre un comentario que incumpla las normas. Las denuncias son privadas y solo se muestran a la revisión interna.</p></div><Flag size={80} aria-hidden="true" /></section>
    {!loading && !isAuthenticated ? <div className="reports-login"><p>Necesitas una sesión activa para enviar una denuncia.</p><a className="button button--lime" href="/login" onClick={event => { event.preventDefault(); navigateToLogin(); }}>Iniciar sesión <ArrowUpRight size={16} /></a></div> : <section className="reports-form-wrap"><form className="reports-form" onSubmit={event => { event.preventDefault(); const id = Number(commentId); if (!Number.isInteger(id) || id < 1) { setMessage("Escribe un ID de comentario válido."); return; } report.mutate({ commentId: id, reason: reason as "spam" | "harassment" | "hate" | "sexual" | "copyright" | "other", details }); }}><label htmlFor="report-comment-id">ID del comentario</label><input id="report-comment-id" inputMode="numeric" value={commentId} onChange={event => setCommentId(event.target.value)} placeholder="Ej. 42" required /><small>El ID aparece en el enlace directo del comentario.</small><label htmlFor="report-reason">Motivo</label><select id="report-reason" value={reason} onChange={event => setReason(event.target.value)}><option value="spam">Spam o publicación repetida</option><option value="harassment">Acoso o insultos</option><option value="hate">Discurso de odio</option><option value="sexual">Contenido sexual inapropiado</option><option value="copyright">Infracción de derechos</option><option value="other">Otro motivo</option></select><label htmlFor="report-details">Detalles opcionales</label><textarea id="report-details" maxLength={1000} value={details} onChange={event => setDetails(event.target.value)} placeholder="Explica brevemente qué debe revisarse…" /><button className="button button--lime" type="submit" disabled={report.isPending}><Send size={16} /> {report.isPending ? "Enviando…" : "Enviar denuncia"}</button>{message && <p className="reports-message" role="status">{message}</p>}</form><div className="reports-note"><CheckCircle2 size={22} /><div><strong>Qué ocurre después</strong><p>El equipo revisará el comentario y podrá marcar la denuncia como atendida. No se elimina contenido automáticamente por una sola denuncia.</p></div></div></section>}
    </main><SiteFooter description="Una comunidad más clara empieza con información útil." /></div>;
}

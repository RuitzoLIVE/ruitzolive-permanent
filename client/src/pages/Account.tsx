import { ArrowLeft, ArrowUpRight, Check, Link2, LoaderCircle, LogOut, ShieldCheck, Unlink, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import SiteFooter from "@/components/SiteFooter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

const asset = { mark: "/manus-storage/ruitzolive-mark_df40bd4d.png", texture: "/manus-storage/ruitzolive-card-texture_3a122d95.png" };
const labels: Record<string, string> = { google: "Google", discord: "Discord", x: "X" };
const providers = ["google", "discord", "x"] as const;

type Provider = (typeof providers)[number];

export default function Account() {
  const [, navigate] = useLocation();
  const { user, loading, logout } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/login" });
  const identities = trpc.auth.identities.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const unlink = trpc.auth.unlinkIdentity.useMutation({ onSuccess: () => identities.refetch() });
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linked = params.get("linked");
    if (linked && linked in labels) setNotice(`Tu cuenta de ${labels[linked]} quedó vinculada a este perfil.`);
    const error = params.get("authError");
    if (error === "google_already_linked") setNotice("Esa cuenta de Google ya está vinculada a otro perfil.");
    if (error === "discord_already_linked") setNotice("Esa cuenta de Discord ya está vinculada a otro perfil.");
    if (error === "google_link_requires_session" || error === "discord_link_requires_session") setNotice("Debes mantener tu sesión activa para vincular una cuenta.");
    if (params.has("linked") || params.has("authError")) window.history.replaceState({}, "", "/cuenta");
  }, []);

  if (loading || !user) return <div className="site-shell login-page"><main className="login-main"><section className="login-card"><LoaderCircle className="login-spinner" aria-label="Cargando cuenta" /></section></main></div>;

  const linkedProviders = new Set((identities.data ?? []).map((identity) => identity.provider));
  const handleUnlink = async (provider: Provider) => {
    if (!window.confirm(`¿Desvincular ${labels[provider]} de este perfil? Podrás volver a vincularlo después.`)) return;
    try { await unlink.mutateAsync({ provider }); setNotice(`${labels[provider]} fue desvinculado de este perfil.`); }
    catch { setNotice(`No se pudo desvincular ${labels[provider]}. Conservamos la cuenta sin cambios.`); }
  };

  return <div className="site-shell login-page">
    <header className="login-header">
      <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><img src={asset.mark} alt="" className="brand__mark" /><span>Ruitzo<span>LIVE</span></span></a>
      <Link className="login-back" href="/"><ArrowLeft size={16} /> Volver al archivo</Link>
    </header>
    <main className="login-main account-main">
      <section className="login-card account-card" style={{ backgroundImage: `linear-gradient(120deg, rgba(16,16,16,.97), rgba(16,16,16,.82)), url(${asset.texture})` }} aria-labelledby="account-title">
        <div className="login-card__index">RZ / PROFILE 002</div><div className="login-card__icon" aria-hidden="true"><UserRound size={30} /></div>
        <p className="section-kicker"><span className="register-dot" /> PERFIL DEL ARCHIVO</p>
        <h1 id="account-title">Tu<br /><em>cuenta.</em></h1>
        <p className="login-card__intro">Administra las formas de acceso asociadas a tu perfil. Vincular un proveedor no crea otra cuenta ni reemplaza tu sesión actual.</p>
        {notice && <div className="auth-notice" role="status"><Check size={16} /> {notice}<button type="button" onClick={() => setNotice(null)} aria-label="Cerrar aviso">×</button></div>}
        <div className="account-identity-list" aria-label="Identidades vinculadas">
          <div className="account-identity"><div><strong>Perfil actual</strong><small>{user.name || "Usuario de RuitzoLIVE"}{user.email ? ` · ${user.email}` : ""}</small></div><span className="account-status"><Check size={14} /> Activo</span></div>
          {providers.map((provider) => linkedProviders.has(provider) ? <div className="account-identity" key={provider}><div><strong>{labels[provider]}</strong><small>Cuenta de {labels[provider]} vinculada</small></div><button type="button" className="account-action account-action--danger" onClick={() => handleUnlink(provider)} disabled={unlink.isPending}><Unlink size={16} /> {unlink.isPending ? "Desvinculando..." : "Desvincular"}</button></div> : <div className="account-identity" key={provider}><div><strong>{labels[provider]}</strong><small>No vinculada a este perfil</small></div><a className="account-action" href={`/api/auth/${provider}/start?mode=link`}><Link2 size={16} /> Vincular {labels[provider]} <ArrowUpRight size={14} /></a></div>)}
        </div>
        <div className="login-legal"><ShieldCheck size={16} aria-hidden="true" /><p>La vinculación se valida con OAuth 2.0, estado seguro y tu sesión activa. Si la identidad ya pertenece a otro perfil, la operación se rechaza.</p></div>
        <button type="button" className="account-logout" onClick={async () => { await logout(); navigate("/login"); }}><LogOut size={16} /> Cerrar sesión</button>
      </section>
    </main>
    <SiteFooter description="Gestiona tus accesos del archivo RuitzoLIVE." backHref="/" backLabel="Volver al inicio ↑" />
  </div>;
}

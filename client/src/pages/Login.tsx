import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, LoaderCircle, ShieldCheck, UserRound } from "lucide-react";
import { startLogin } from "@/const";
import SiteFooter from "@/components/SiteFooter";
import { authLegalLinks } from "@/lib/authLinks";

const asset = {
  mark: "/manus-storage/ruitzolive-mark_df40bd4d.png",
  texture: "/manus-storage/ruitzolive-card-texture_3a122d95.png",
};

type SocialProvider = "google" | "discord" | "x";
type AuthNoticeProvider = "Manus" | "Google" | "Discord" | "X" | "proveedor seleccionado";

export function getAuthNoticeProvider(authError: string): AuthNoticeProvider {
  if (authError.startsWith("manus_")) return "Manus";
  if (authError.startsWith("google_")) return "Google";
  if (authError.startsWith("discord_")) return "Discord";
  if (authError.startsWith("x_")) return "X";
  // Nunca atribuir un error sin prefijo a Google: cada proveedor tiene su
  // namespace y un fallback genérico evita diagnosticar el flujo equivocado.
  return "proveedor seleccionado";
}

export default function Login() {
  const [socialLoading, setSocialLoading] = useState<SocialProvider | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const auth = params.get("auth");
    const authError = params.get("authError");
    if (auth === "google") setAuthNotice("Sesión iniciada con Google.");
    if (auth === "discord") setAuthNotice("Sesión iniciada con Discord.");
    if (auth === "x") setAuthNotice("Sesión iniciada con X.");
    if (authError) {
      const provider = getAuthNoticeProvider(authError);
      setAuthNotice(authError.endsWith("access_denied") ? `Cancelaste el acceso con ${provider}.` : `No se pudo completar el acceso con ${provider}. Inténtalo de nuevo.`);
    }
    if (auth || authError) window.history.replaceState({}, "", window.location.pathname);
  }, []);

  const startSocialLogin = (provider: SocialProvider, event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (socialLoading) return;
    setSocialLoading(provider);
    window.location.assign(`/api/auth/${provider}/start`);
  };

  return (
    <div className="site-shell login-page">
      {authNotice && <div className="auth-notice" role="status">{authNotice}<button type="button" onClick={() => setAuthNotice(null)} aria-label="Cerrar aviso">×</button></div>}
      <header className="login-header">
        <a href="/" className="brand" aria-label="RuitzoLIVE inicio">
          <img src={asset.mark} alt="" className="brand__mark" />
          <span>Ruitzo<span>LIVE</span></span>
        </a>
        <a className="login-back" href="/"><ArrowLeft size={16} /> Volver al archivo</a>
      </header>

      <main className="login-main">
        <section className="login-card" style={{ backgroundImage: `linear-gradient(120deg, rgba(16,16,16,.97), rgba(16,16,16,.82)), url(${asset.texture})` }} aria-labelledby="login-title">
          <div className="login-card__index">RZ / ACCESS 001</div>
          <div className="login-card__icon" aria-hidden="true"><UserRound size={30} /></div>
          <p className="section-kicker"><span className="register-dot" /> ACCESO AL ARCHIVO</p>
          <h1 id="login-title">Iniciar<br /><em>sesión.</em></h1>
          <p className="login-card__intro">Elige cómo quieres entrar a RuitzoLIVE. Tu sesión se usa para identificarte y mantener el acceso seguro al sitio.</p>

          <div className="login-methods" aria-label="Métodos de inicio de sesión">
            <button className="login-method focus-ring login-method--manus" type="button" onClick={() => startLogin()}>
              <span><strong>Manus</strong><small>Acceso principal del sitio</small></span><ArrowUpRight size={19} />
            </button>
            <a className={`login-method focus-ring ${socialLoading === "google" ? "is-loading" : ""}`} href="/api/auth/google/start" onClick={(event) => startSocialLogin("google", event)} aria-disabled={socialLoading === "google"}>
              <span><strong>{socialLoading === "google" ? "Conectando..." : "Google"}</strong><small>Cuenta de Google</small></span>{socialLoading === "google" ? <LoaderCircle className="login-spinner" size={19} /> : <ArrowUpRight size={19} />}
            </a>
            <a className={`login-method focus-ring login-method--discord ${socialLoading === "discord" ? "is-loading" : ""}`} href="/api/auth/discord/start" onClick={(event) => startSocialLogin("discord", event)} aria-disabled={socialLoading === "discord"}>
              <span><strong>{socialLoading === "discord" ? "Conectando..." : "Discord"}</strong><small>Cuenta de Discord</small></span>{socialLoading === "discord" ? <LoaderCircle className="login-spinner" size={19} /> : <ArrowUpRight size={19} />}
            </a>
            <a className={`login-method focus-ring login-method--x ${socialLoading === "x" ? "is-loading" : ""}`} href="/api/auth/x/start" onClick={(event) => startSocialLogin("x", event)} aria-disabled={socialLoading === "x"}>
              <span><strong>{socialLoading === "x" ? "Conectando..." : "X"}</strong><small>Cuenta de X</small></span>{socialLoading === "x" ? <LoaderCircle className="login-spinner" size={19} /> : <ArrowUpRight size={19} />}
            </a>
          </div>

          <div className="login-legal">
            <ShieldCheck size={16} aria-hidden="true" />
            <p>Antes de iniciar sesión, consulta nuestras <a className="focus-ring" href={authLegalLinks[0].href}>{authLegalLinks[0].label}</a> y <a className="focus-ring" href={authLegalLinks[1].href}>{authLegalLinks[1].label}</a>.</p>
          </div>
        </section>
      </main>

      <SiteFooter description="Acceso seguro al archivo de RuitzoLIVE." backHref="/" backLabel="Volver al inicio ↑" />
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, LoaderCircle, ShieldCheck, UserRound } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import BrandMark from "@/components/BrandMark";
import OfficialBrandIcon, { type OfficialBrand } from "@/components/OfficialBrandIcon";
import { authLegalLinks } from "@/lib/authLinks";
const asset = {
  texture: "/manus-storage/ruitzolive-card-texture_3a122d95.png",
};

type SocialProvider = "google" | "discord" | "twitch" | "kick" | "x" | "spotify";
type AuthNoticeProvider = "Auth0" | "Manus" | "Google" | "Discord" | "Twitch" | "Kick" | "X" | "Spotify" | "proveedor seleccionado";
const providerIcon: Record<SocialProvider, OfficialBrand> = {
  google: "Google",
  discord: "Discord",
  twitch: "Twitch",
  kick: "Kick",
  x: "X",
  spotify: "Spotify",
};

const auth0Providers = new Set<SocialProvider>(["x", "spotify"]);

export function getProviderLoginHref(provider: SocialProvider): string {
  return auth0Providers.has(provider)
    ? "/api/auth/auth0/start"
    : `/api/auth/${provider}/start`;
}

export function getAuthNoticeProvider(authError: string): AuthNoticeProvider {
  if (authError.startsWith("auth0_")) return "Auth0";
  if (authError.startsWith("manus_")) return "Manus";
  if (authError.startsWith("google_")) return "Google";
  if (authError.startsWith("discord_")) return "Discord";
  if (authError.startsWith("twitch_")) return "Twitch";
  if (authError.startsWith("kick_")) return "Kick";
  if (authError.startsWith("x_")) return "X";
  if (authError.startsWith("spotify_")) return "Spotify";
  // Nunca atribuir un error sin prefijo a Google: cada proveedor tiene su
  // namespace y un fallback genérico evita diagnosticar el flujo equivocado.
  return "proveedor seleccionado";
}

function getAuthNotice(auth: string | null, authError: string | null): string | null {
  if (auth === "auth0") return "Sesión iniciada correctamente con Auth0.";
  if (auth === "google") return "Sesión iniciada con Google.";
  if (auth === "discord") return "Sesión iniciada con Discord.";
  if (auth === "twitch") return "Sesión iniciada con Twitch.";
  if (auth === "kick") return "Sesión iniciada con Kick.";
  if (auth === "x") return "Sesión iniciada con X.";
  if (auth === "spotify") return "Sesión iniciada con Spotify.";
  if (!authError) return null;
  const provider = getAuthNoticeProvider(authError);
  return authError.endsWith("access_denied")
    ? `Cancelaste el acceso con ${provider}.`
    : `No se pudo completar el acceso con ${provider}. Inténtalo de nuevo.`;
}

export function getAuthCallbackState(search: string) {
  const params = new URLSearchParams(search);
  const auth = params.get("auth");
  const authError = params.get("authError");
  return {
    auth,
    authError,
    processing: params.get("authProcessing") === "1",
    notice: getAuthNotice(auth, authError),
  };
}

export default function Login() {
  const [socialLoading, setSocialLoading] = useState<SocialProvider | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authProcessing, setAuthProcessing] = useState(false);

  useEffect(() => {
    const { auth, authError, processing, notice } = getAuthCallbackState(window.location.search);
    const hasCallbackState = Boolean(auth || authError);
    if (!hasCallbackState) return;
    if (!processing) {
      setAuthNotice(notice);
      window.history.replaceState({}, "", window.location.pathname);
      return;
    }
    setAuthProcessing(true);
    const timer = window.setTimeout(() => {
      setAuthProcessing(false);
      setAuthNotice(notice);
      window.history.replaceState({}, "", window.location.pathname);
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  const startSocialLogin = (provider: SocialProvider, event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (socialLoading) return;
    setSocialLoading(provider);
    window.location.assign(getProviderLoginHref(provider));
  };

  return (
    <div className="site-shell login-page">
      {authProcessing && <div className="auth-processing" role="status" aria-live="polite" aria-label="Procesando la respuesta de autenticación">
        <div className="auth-processing__card">
          <div className="auth-processing__signal" aria-hidden="true"><span /><span /><span /></div>
          <LoaderCircle className="auth-processing__spinner" size={34} aria-hidden="true" />
          <p className="auth-processing__eyebrow">RZ / AUTH RESPONSE</p>
          <h2>Verificando<br /><em>acceso.</em></h2>
          <p className="auth-processing__copy">Estamos confirmando tu sesión de forma segura.</p>
        </div>
      </div>}
      {authNotice && <div className="auth-notice" role="status">{authNotice}<button type="button" onClick={() => setAuthNotice(null)} aria-label="Cerrar aviso">×</button></div>}
      <header className="login-header">
        <a href="/" className="brand" aria-label="RuitzoLIVE inicio">
          <BrandMark />
          <span>Ruitzo<span>LIVE</span></span>
        </a>
        <a className="login-back" href="/"><ArrowLeft size={16} /> Volver al archivo</a>
      </header>

      <main className="login-main">
        <section className="login-card" style={{ backgroundImage: `linear-gradient(120deg, color-mix(in srgb, var(--ink) 97%, transparent), color-mix(in srgb, var(--ink) 82%, transparent)), url(${asset.texture})` }} aria-labelledby="login-title">
          <div className="login-card__index">RZ / ACCESS 001</div>
          <div className="login-card__icon" aria-hidden="true"><UserRound size={30} /></div>
          <p className="section-kicker"><span className="register-dot" /> ACCESO AL ARCHIVO</p>
          <h1 id="login-title">Iniciar<br /><em>sesión.</em></h1>
          <p className="login-card__intro">Elige cómo quieres entrar a RuitzoLIVE. Tu sesión se usa para identificarte y mantener el acceso seguro al sitio.</p>

          <div className="login-methods" aria-label="Métodos públicos de inicio de sesión">
            <a className={`login-method focus-ring login-method--google ${socialLoading === "google" ? "is-loading" : ""}`} href="/api/auth/google/start" onClick={(event) => startSocialLogin("google", event)} aria-disabled={socialLoading === "google"}>
              <span className="login-method__label"><OfficialBrandIcon brand={providerIcon.google} size={22} className="login-method__icon" /><span><strong>{socialLoading === "google" ? "Conectando..." : "Google"}</strong><small>Cuenta de Google</small></span></span>{socialLoading === "google" ? <LoaderCircle className="login-spinner" size={19} /> : <ArrowUpRight size={19} />}
            </a>
            <a className={`login-method focus-ring login-method--discord ${socialLoading === "discord" ? "is-loading" : ""}`} href="/api/auth/discord/start" onClick={(event) => startSocialLogin("discord", event)} aria-disabled={socialLoading === "discord"}>
              <span className="login-method__label"><OfficialBrandIcon brand={providerIcon.discord} size={22} className="login-method__icon" /><span><strong>{socialLoading === "discord" ? "Conectando..." : "Discord"}</strong><small>Cuenta de Discord</small></span></span>{socialLoading === "discord" ? <LoaderCircle className="login-spinner" size={19} /> : <ArrowUpRight size={19} />}
            </a>
            <a className={`login-method focus-ring login-method--twitch ${socialLoading === "twitch" ? "is-loading" : ""}`} href="/api/auth/twitch/start" onClick={(event) => startSocialLogin("twitch", event)} aria-disabled={socialLoading === "twitch"}>
              <span className="login-method__label"><OfficialBrandIcon brand={providerIcon.twitch} size={22} className="login-method__icon" /><span><strong>{socialLoading === "twitch" ? "Conectando..." : "Twitch"}</strong><small>Cuenta de Twitch</small></span></span>{socialLoading === "twitch" ? <LoaderCircle className="login-spinner" size={19} /> : <ArrowUpRight size={19} />}
            </a>
            <a className={`login-method focus-ring login-method--kick ${socialLoading === "kick" ? "is-loading" : ""}`} href="/api/auth/kick/start" onClick={(event) => startSocialLogin("kick", event)} aria-disabled={socialLoading === "kick"}>
              <span className="login-method__label"><OfficialBrandIcon brand={providerIcon.kick} size={22} className="login-method__icon" /><span><strong>{socialLoading === "kick" ? "Conectando..." : "Kick"}</strong><small>Cuenta de Kick</small></span></span>{socialLoading === "kick" ? <LoaderCircle className="login-spinner" size={19} /> : <ArrowUpRight size={19} />}
            </a>
            <a className={`login-method focus-ring login-method--x ${socialLoading === "x" ? "is-loading" : ""}`} href={getProviderLoginHref("x")} onClick={(event) => startSocialLogin("x", event)} aria-disabled={socialLoading === "x"}>
              <span className="login-method__label"><OfficialBrandIcon brand={providerIcon.x} size={22} className="login-method__icon" /><span><strong>{socialLoading === "x" ? "Conectando..." : "X"}</strong><small>Cuenta de X</small></span></span>{socialLoading === "x" ? <LoaderCircle className="login-spinner" size={19} /> : <ArrowUpRight size={19} />}
            </a>
            <a className={`login-method focus-ring login-method--spotify ${socialLoading === "spotify" ? "is-loading" : ""}`} href={getProviderLoginHref("spotify")} onClick={(event) => startSocialLogin("spotify", event)} aria-disabled={socialLoading === "spotify"}>
              <span className="login-method__label"><OfficialBrandIcon brand={providerIcon.spotify} size={22} className="login-method__icon" /><span><strong>{socialLoading === "spotify" ? "Conectando..." : "Spotify"}</strong><small>Cuenta de Spotify</small></span></span>{socialLoading === "spotify" ? <LoaderCircle className="login-spinner" size={19} /> : <ArrowUpRight size={19} />}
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

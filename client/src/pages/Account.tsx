import { AlertCircle, ArrowLeft, ArrowUpRight, BadgeCheck, Check, ImagePlus, Link2, LoaderCircle, LogOut, ShieldAlert, ShieldCheck, Sparkles, Trash2, Unlink, UserRound, X } from "lucide-react";
import React, { ChangeEvent, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import SiteFooter from "@/components/SiteFooter";
import BrandMark from "@/components/BrandMark";
import AvatarWithDecoration from "@/components/AvatarWithDecoration";
import OfficialBrandIcon, { type OfficialBrand } from "@/components/OfficialBrandIcon";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const asset = { texture: "/manus-storage/ruitzolive-card-texture_3a122d95.png" };
const labels: Record<string, string> = { google: "Google", discord: "Discord", twitch: "Twitch", kick: "Kick", x: "X", spotify: "Spotify" };
const providerBrands: Partial<Record<string, OfficialBrand>> = { x: "X", spotify: "Spotify" };
const providers = ["google", "discord", "twitch", "kick", "x", "spotify"] as const;
const providerDescriptions: Record<(typeof providers)[number], string> = {
  google: "Acceso con tu cuenta de Google.",
  discord: "Acceso con tu cuenta de Discord.",
  twitch: "Acceso con tu cuenta de Twitch.",
  kick: "Acceso con tu cuenta de Kick.",
  x: "Acceso con tu cuenta de X.",
  spotify: "Conexión musical para tu perfil.",
};
const auth0LinkHref = (provider: Provider) => `/api/auth/auth0/start?mode=link&provider=${provider}`;
const DELETE_CONFIRMATION = "ELIMINAR MI CUENTA";
export const PROFILE_SAVE_FEEDBACK_DURATION_MS = 5_000;
type Provider = (typeof providers)[number];
type AvatarProvider = Exclude<Provider, "spotify" | "x">;
type AvatarSource = AvatarProvider | "gravatar" | "custom";

function initials(value?: string | null) {
  return (value ?? "R").trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "R";
}

export function formatConnectionSyncTime(value?: string | null): string {
  if (!value) return "Sin sincronización registrada";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Sincronización no disponible";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function Account() {
  const [, navigate] = useLocation();
  const { user, loading, logout } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/login" });
  const utils = trpc.useUtils();
  const identities = trpc.auth.identities.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const connectionStatus = trpc.auth.connectionStatus.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const profile = trpc.auth.profile.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const unlink = trpc.auth.unlinkIdentity.useMutation({ onSuccess: () => { identities.refetch(); profile.refetch(); } });
  const saveProfile = trpc.auth.saveProfile.useMutation({ onSuccess: () => { profile.refetch(); utils.auth.me.invalidate(); } });
  const uploadImage = trpc.auth.uploadProfileImage.useMutation({ onSuccess: () => { profile.refetch(); utils.auth.me.invalidate(); } });
  const resetImage = trpc.auth.resetProfileImage.useMutation({ onSuccess: () => { profile.refetch(); utils.auth.me.invalidate(); } });
  const gravatar = trpc.auth.checkGravatar.useQuery(undefined, { enabled: false, retry: false });
  const refreshGravatar = trpc.auth.refreshGravatarAvatar.useMutation();
  const deleteAccount = trpc.auth.deleteAccount.useMutation();
  const avatarInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [noticeTone, setNoticeTone] = useState<"success" | "error">("success");
  const showNotice = (message: string, tone: "success" | "error" = "success") => { setNoticeTone(tone); setNotice(message); };
  const [displayName, setDisplayName] = useState("");
  const [nickname, setNickname] = useState("");
  const [selectedAvatarSource, setSelectedAvatarSource] = useState<AvatarSource | null>(null);
  const [isDiscordAvatarDecorationEnabled, setIsDiscordAvatarDecorationEnabled] = useState(true);
  const [saveFeedback, setSaveFeedback] = useState<"success" | "error" | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linked = params.get("linked");
    if (linked === "discord") showNotice("Tu identidad de Discord quedó vinculada y sus datos de perfil se actualizaron.");
    else if (linked === "spotify") showNotice("Tu identidad de Spotify quedó vinculada a este perfil.", "success");
    else if (linked && linked in labels) showNotice(`Tu cuenta de ${labels[linked]} quedó vinculada a este perfil.`);
    const error = params.get("authError");
    if (error === "google_already_linked") showNotice("Esa cuenta de Google ya está vinculada a otro perfil. No hicimos cambios.");
    if (error === "discord_already_linked") showNotice("Esa cuenta de Discord ya está vinculada a otro perfil. No hicimos cambios.");
    if (error === "twitch_already_linked") showNotice("Esa cuenta de Twitch ya está vinculada a otro perfil. No hicimos cambios.");
    if (error === "kick_already_linked") showNotice("Esa cuenta de Kick ya está vinculada a otro perfil. No hicimos cambios.", "error");
    if (error === "spotify_already_linked") showNotice("Esa cuenta de Spotify ya está vinculada a otro perfil. No hicimos cambios.", "error");
    if (error === "spotify_callback") showNotice("Spotify no pudo completar la vinculación. Tu perfil no fue modificado.", "error");
    if (error === "spotify_session_changed") showNotice("La sesión cambió mientras se autorizaba Spotify. Inicia la vinculación nuevamente desde esta cuenta.", "error");
    if (error === "spotify_spotify_profile_failed" || error === "spotify_spotify_token_exchange_failed" || error === "spotify_spotify_refresh_token_missing") showNotice("Spotify autorizó la solicitud, pero no entregó los datos necesarios para vincular la cuenta. Inténtalo nuevamente.", "error");
    if (error === "google_link_requires_session" || error === "discord_link_requires_session" || error === "twitch_link_requires_session" || error === "kick_link_requires_session" || error === "spotify_link_requires_session") showNotice("Debes mantener tu sesión activa para vincular una cuenta.");
    if (params.has("linked") || params.has("authError")) window.history.replaceState({}, "", "/cuenta");
  }, []);

  useEffect(() => {
    if (!profile.data) return;
    setDisplayName(profile.data.displayName ?? profile.data.name ?? "");
    setNickname(profile.data.nickname ?? "");
    setSelectedAvatarSource((profile.data.avatarSource as AvatarSource | null) ?? null);
    setIsDiscordAvatarDecorationEnabled(profile.data.discordAvatarDecorationEnabled ?? true);
    window.sessionStorage.setItem("ruitzolive-profile-toggle", JSON.stringify({ avatarUrl: profile.data.avatarUrl ?? null, avatarDecorationUrl: profile.data.avatarDecorationUrl ?? null, signedIn: true }));
  }, [profile.data]);

  useEffect(() => {
    if (!saveFeedback) return;
    const timeout = window.setTimeout(() => setSaveFeedback(null), PROFILE_SAVE_FEEDBACK_DURATION_MS);
    return () => window.clearTimeout(timeout);
  }, [saveFeedback]);

  if (loading || !user || profile.isLoading) return <div className="site-shell login-page"><main className="login-main"><section className="login-card"><LoaderCircle className="login-spinner" aria-label="Cargando cuenta" /></section></main></div>;

  const linkedIdentityList = (identities.data ?? []).filter(identity => providers.includes(identity.provider as Provider));
  const linkedProviders = new Set(linkedIdentityList.map(identity => identity.provider));
  const primaryProvider = linkedIdentityList[0]?.provider as Provider | undefined;
  const linkedCount = linkedIdentityList.length;
  const providerCount = providers.length;
  const profileName = profile.data?.displayName || profile.data?.name || user.name || "Usuario de RuitzoLIVE";
  const profileAvatar = profile.data?.avatarUrl;
  const profileAvatarDecoration = profile.data?.avatarDecorationUrl ?? null;
  const avatarSources = profile.data?.availableAvatarSources ?? [];
  const previewAvatarSource = selectedAvatarSource ?? (profile.data?.avatarSource as AvatarSource | null);
  const previewAvatarUrl = previewAvatarSource === "custom"
    ? profile.data?.customAvatarUrl ?? null
    : previewAvatarSource === "gravatar"
      ? (profile.data?.avatarSource === "gravatar" ? profile.data.avatarUrl : gravatar.data?.avatarUrl ?? null)
      : avatarSources.find(source => source.provider === previewAvatarSource)?.avatarUrl ?? profileAvatar ?? null;
  const previewAvatarDecoration = previewAvatarSource === "discord" && isDiscordAvatarDecorationEnabled
    ? avatarSources.find(source => source.provider === "discord")?.avatarDecorationUrl ?? null
    : null;
  const hasDiscordAvatarDecoration = previewAvatarSource === "discord" && Boolean(avatarSources.find(source => source.provider === "discord")?.avatarDecorationUrl);
  const previewAvatarLabel = previewAvatarSource === "gravatar"
    ? "Gravatar"
    : previewAvatarSource === "custom"
      ? "tu imagen personalizada"
      : previewAvatarSource && previewAvatarSource in labels
        ? labels[previewAvatarSource]
        : "tu foto actual";
  const isSaving = saveProfile.isPending || uploadImage.isPending || resetImage.isPending || refreshGravatar.isPending;
  const hasPendingProfileChanges = displayName !== (profile.data?.displayName ?? profile.data?.name ?? "")
    || nickname !== (profile.data?.nickname ?? "")
    || selectedAvatarSource !== ((profile.data?.avatarSource as AvatarSource | null) ?? null)
    || isDiscordAvatarDecorationEnabled !== (profile.data?.discordAvatarDecorationEnabled ?? true);
  const isUsingGravatar = selectedAvatarSource === "gravatar" || profile.data?.avatarSource === "gravatar";
  const socialConnections = [
    { provider: "x" as const, label: "X", description: "Inicio de sesión y acceso social mediante Auth0.", status: connectionStatus.data?.x },
    { provider: "spotify" as const, label: "Spotify", description: "Inicio de sesión y conexión musical mediante Auth0.", status: connectionStatus.data?.spotify },
  ];

  const syncProfileAvatar = (avatarUrl?: string | null, avatarDecorationUrl?: string | null) => {
    window.sessionStorage.setItem("ruitzolive-profile-toggle", JSON.stringify({ avatarUrl: avatarUrl ?? null, avatarDecorationUrl: avatarDecorationUrl ?? null, signedIn: true }));
    window.dispatchEvent(new Event("ruitzolive-profile-updated"));
  };

  const handleUnlink = async (provider: Provider) => {
    if (!window.confirm(`¿Desvincular ${labels[provider]} de este perfil? Podrás volver a vincularlo después.`)) return;
    try { await unlink.mutateAsync({ provider }); showNotice(`${labels[provider]} fue desvinculado de este perfil.`); }
    catch { showNotice(`No se pudo desvincular ${labels[provider]}. Conservamos la cuenta sin cambios.`); }
  };

  const handleImage = async (event: ChangeEvent<HTMLInputElement>, kind: "avatar" | "banner") => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!/image\/(png|jpeg|webp)/.test(file.type) || file.size > 2 * 1024 * 1024) {
      showNotice("Usa una imagen PNG, JPG o WebP de hasta 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try { await uploadImage.mutateAsync({ kind, dataUrl: String(reader.result) }); setNotice(kind === "avatar" ? "Tu foto de perfil fue actualizada." : "Tu banner fue actualizado."); }
      catch { showNotice("No pudimos guardar la imagen. Tu perfil anterior sigue intacto."); }
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarSource = (source: AvatarSource) => {
    setSelectedAvatarSource(source);
    setSaveFeedback(null);
    const sourceName = source === "gravatar" ? "Gravatar" : source === "custom" ? "tu imagen personalizada" : labels[source];
    showNotice(`Seleccionaste la foto de ${sourceName}. Guarda los cambios del perfil para aplicarla.`);
  };

  const handleSaveProfile = async () => {
    try {
      const savedProfile = await saveProfile.mutateAsync({ displayName, nickname, avatarSource: selectedAvatarSource, discordAvatarDecorationEnabled: isDiscordAvatarDecorationEnabled });
      syncProfileAvatar(savedProfile.avatarUrl, savedProfile.avatarDecorationUrl);
      await profile.refetch();
      showNotice("Los cambios de tu perfil fueron guardados.");
      setSaveFeedback("success");
    } catch {
      showNotice("No pudimos guardar los cambios. Tu perfil anterior sigue intacto.");
      setSaveFeedback("error");
    }
  };

  const handleGravatarCheck = async () => {
    const result = await gravatar.refetch();
    setNotice(result.data?.available
      ? "Encontramos una foto Gravatar. Ya puedes seleccionarla como fuente de avatar."
      : "No encontramos una foto Gravatar apta para este perfil. No hicimos cambios.");
  };

  const handleGravatarRefresh = async () => {
    try {
      const refreshedProfile = await refreshGravatar.mutateAsync();
      syncProfileAvatar(refreshedProfile.avatarUrl, refreshedProfile.avatarDecorationUrl);
      setSelectedAvatarSource("gravatar");
      await profile.refetch();
      await gravatar.refetch();
      showNotice("Actualizamos tu foto desde Gravatar.");
    } catch {
      showNotice("No pudimos actualizar Gravatar. Verifica que exista una imagen pública asociada a tu correo.");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteAccount.mutateAsync({ confirmation: DELETE_CONFIRMATION });
      window.sessionStorage.removeItem("manus-cookie");
      window.sessionStorage.removeItem("ruitzolive-profile-toggle");
      window.location.assign("/");
    } catch {
      showNotice("No fue posible eliminar la cuenta. No se borró ningún dato.");
    }
  };

  return <div className="site-shell login-page">
    <header className="login-header">
      <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><BrandMark /><span>Ruitzo<span>LIVE</span></span></a>
      <Link className="login-back" href="/"><ArrowLeft size={16} /> Volver al archivo</Link>
    </header>
    <main className="login-main account-main">
      <section className="login-card account-card" style={{ backgroundImage: `linear-gradient(120deg, color-mix(in srgb, var(--ink) 97%, transparent), color-mix(in srgb, var(--ink) 82%, transparent)), url(${asset.texture})` }} aria-labelledby="account-title">
        <div className="login-card__index">RZ / PROFILE 002</div><div className="login-card__icon" aria-hidden="true"><UserRound size={30} /></div>
        <p className="section-kicker"><span className="register-dot" /> PERFIL DEL ARCHIVO</p>
        <h1 id="account-title">Tu<br /><em>cuenta.</em></h1>
        <p className="login-card__intro">Personaliza tu perfil y administra tus accesos. Una identidad ya vinculada a otro perfil se rechaza automáticamente para evitar cuentas duplicadas.</p>
        {notice && <div className={`auth-notice auth-notice--${noticeTone}`} role={noticeTone === "error" ? "alert" : "status"} aria-live={noticeTone === "error" ? "assertive" : "polite"}>{noticeTone === "error" ? <AlertCircle size={17} aria-hidden="true" /> : <Check size={17} aria-hidden="true" />}<span>{notice}</span><button type="button" onClick={() => { setNotice(null); setNoticeTone("success"); }} aria-label="Cerrar aviso"><X size={15} /></button></div>}

        <section className="account-profile" aria-labelledby="profile-customization-title">
          <div className="account-banner" style={profile.data?.bannerUrl ? { backgroundImage: `linear-gradient(90deg, color-mix(in srgb, var(--ink) 72%, transparent), color-mix(in srgb, var(--ink) 25%, transparent)), url(${profile.data.bannerUrl})` } : undefined}>
            <button type="button" className="account-image-action" onClick={() => bannerInput.current?.click()} disabled={isSaving}><ImagePlus size={15} /> Cambiar banner</button>
            {profile.data?.bannerUrl && <button type="button" className="account-image-action account-image-action--ghost" onClick={() => resetImage.mutate({ kind: "banner" })} disabled={isSaving}>Quitar</button>}
          </div>
          <input ref={bannerInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={event => handleImage(event, "banner")} />
          <div className="account-profile__identity">
            <button type="button" className="account-avatar account-avatar--editable" onClick={() => avatarInput.current?.click()} aria-label="Cambiar foto de perfil" disabled={isSaving}>
              <AvatarWithDecoration className="account-avatar__media" avatarUrl={profileAvatar} decorationUrl={profileAvatarDecoration} fallback={initials(profileName)} /><span className="account-avatar__edit"><ImagePlus size={14} /></span>
            </button>
            <input ref={avatarInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={event => handleImage(event, "avatar")} />
            <div><p className="account-profile__label" id="profile-customization-title">IDENTIDAD VISIBLE</p><h2>{profileName}</h2><p>{profile.data?.nickname ? `@${profile.data.nickname}` : "Sin apodo visible"}</p></div>
          </div>
          <div className="account-profile-form">
            <label>Nombre visible<input value={displayName} onChange={event => { setDisplayName(event.target.value); setSaveFeedback(null); }} maxLength={100} placeholder="Tu nombre" /></label>
            <label>Apodo<input value={nickname} onChange={event => { setNickname(event.target.value); setSaveFeedback(null); }} maxLength={60} placeholder="Alias opcional" /></label>
            {profile.data?.avatarSource === "custom" && <div className="account-form-actions"><button type="button" className="account-text-button" onClick={() => resetImage.mutate({ kind: "avatar" })} disabled={isSaving}>Quitar foto personalizada</button></div>}
          </div>
          <section className="account-avatar-sources" aria-labelledby="avatar-source-title">
            <div><p className="account-profile__label">ORIGEN DE LA FOTO</p><h3 id="avatar-source-title">Elige una imagen disponible</h3></div>
            <div className="account-avatar-sources__choices">
              {avatarSources.map(source => source.provider === "discord" && source.needsAvatarRefresh
                ? <a key={source.provider} className="account-avatar-source account-avatar-source--check" href="/api/auth/discord/start?mode=link" aria-label="Actualizar avatar Discord"><span className="account-avatar-source__mono">D</span><span>Actualizar Discord</span><ArrowUpRight size={14} aria-hidden="true" /></a>
                : <button type="button" key={source.provider} className={`account-avatar-source${selectedAvatarSource === source.provider ? " is-active" : ""}`} onClick={() => handleAvatarSource(source.provider as AvatarSource)} disabled={isSaving} aria-pressed={selectedAvatarSource === source.provider}><AvatarWithDecoration className="account-avatar-source__image" avatarUrl={source.avatarUrl} decorationUrl={source.provider === "discord" && selectedAvatarSource === "discord" && isDiscordAvatarDecorationEnabled ? source.avatarDecorationUrl : null} /><span>{source.label}</span>{selectedAvatarSource === source.provider && <Check size={14} aria-label="Seleccionada" />}</button>)}
              {profile.data?.avatarKey && profile.data?.customAvatarUrl && <button type="button" className={`account-avatar-source${selectedAvatarSource === "custom" ? " is-active" : ""}`} onClick={() => handleAvatarSource("custom")} disabled={isSaving} aria-pressed={selectedAvatarSource === "custom"}><img src={profile.data.customAvatarUrl} alt="" /><span>Personalizada</span>{selectedAvatarSource === "custom" && <Check size={14} aria-label="Seleccionada" />}</button>}
              {gravatar.data?.available ? <button type="button" className={`account-avatar-source${selectedAvatarSource === "gravatar" ? " is-active" : ""}`} onClick={() => handleAvatarSource("gravatar")} disabled={isSaving} aria-pressed={selectedAvatarSource === "gravatar"}><span className="account-avatar-source__mono">G</span><span>Gravatar</span>{selectedAvatarSource === "gravatar" && <Check size={14} aria-label="Seleccionada" />}</button> : isUsingGravatar ? <button type="button" className="account-avatar-source account-avatar-source--check" onClick={handleGravatarRefresh} disabled={isSaving}><span className="account-avatar-source__mono">G</span><span>{refreshGravatar.isPending ? "Actualizando…" : "Actualizar Gravatar"}</span></button> : <button type="button" className="account-avatar-source account-avatar-source--check" onClick={handleGravatarCheck} disabled={gravatar.isFetching || isSaving}><span className="account-avatar-source__mono">G</span><span>{gravatar.isFetching ? "Buscando…" : "Comprobar Gravatar"}</span></button>}
            </div>
            {hasDiscordAvatarDecoration && <button type="button" className={`account-text-button account-avatar-decoration-toggle${isDiscordAvatarDecorationEnabled ? " is-active" : ""}`} onClick={() => { setIsDiscordAvatarDecorationEnabled(enabled => !enabled); setSaveFeedback(null); setNotice(isDiscordAvatarDecorationEnabled ? "Ocultarás la decoración Discord al guardar los cambios." : "Usarás la decoración oficial de Discord al guardar los cambios."); }} disabled={isSaving} aria-pressed={isDiscordAvatarDecorationEnabled}><Sparkles size={15} aria-hidden="true" /> {isDiscordAvatarDecorationEnabled ? "Decoración Discord activada" : "Usar decoración Discord"}</button>}
            {gravatar.data?.available && isUsingGravatar && <button type="button" className="account-text-button" onClick={handleGravatarRefresh} disabled={isSaving}>{refreshGravatar.isPending ? "Actualizando Gravatar…" : "Actualizar foto Gravatar"}</button>}
            <div className="account-avatar-preview" aria-live="polite">
              <div className="account-avatar-preview__image" aria-hidden={!previewAvatarUrl}>
                <AvatarWithDecoration avatarUrl={previewAvatarUrl} decorationUrl={previewAvatarDecoration} alt={`Vista previa ampliada de ${previewAvatarLabel}`} fallback={previewAvatarSource === "gravatar" ? "G" : initials(profileName)} />
              </div>
              <div>
                <p className="account-profile__label">VISTA PREVIA AMPLIADA</p>
                <h4>{previewAvatarLabel}</h4>
                <p>{hasPendingProfileChanges ? "Esta foto se aplicará cuando guardes los cambios." : "Esta es la foto actualmente visible en tu perfil."}</p>
              </div>
            </div>
            <p className="account-avatar-sources__privacy">Solo se pueden seleccionar fotos que existan en tus identidades vinculadas. Si Discord pide actualizarse, vuelve a autorizarlo para recuperar su foto; si entrega una decoración oficial, puedes activarla u ocultarla antes de guardar. Gravatar se consulta solo si lo solicitas y no guardamos su hash.</p>
          </section>
          <div className="account-form-actions account-form-actions--final">
            <button type="button" className="account-action" onClick={handleSaveProfile} disabled={isSaving || !hasPendingProfileChanges}>{saveProfile.isPending ? "Guardando..." : "Guardar cambios del perfil"}</button>
            {hasPendingProfileChanges && <span className="account-form-status" role="status">Cambios sin guardar</span>}
          </div>
          {saveFeedback && <div className={`account-save-feedback account-save-feedback--${saveFeedback}`} role={saveFeedback === "error" ? "alert" : "status"} aria-live={saveFeedback === "error" ? "assertive" : "polite"}>
            {saveFeedback === "success" ? <Check size={16} aria-hidden="true" /> : <ShieldAlert size={16} aria-hidden="true" />}
            <span>{saveFeedback === "success" ? "Cambios de perfil guardados." : "No se pudieron guardar los cambios. Conservamos tu borrador."}</span>
            <small>Este aviso se cerrará automáticamente.</small>
          </div>}
        </section>

        <section className="account-section account-social-connections" aria-labelledby="social-connections-title">
          <div className="account-section__heading"><div><p className="account-profile__label">ESTADO DE CONEXIÓN</p><h2 id="social-connections-title">Tus cuentas sociales</h2><p className="account-section__intro">Comprueba rápidamente si X y Spotify están disponibles en este perfil. Nunca mostramos tokens ni credenciales.</p></div><ShieldCheck size={22} aria-hidden="true" /></div>
          <div className="account-social-grid">
            {socialConnections.map(({ provider, label, description, status }) => {
              const brand = providerBrands[provider];
              const isConnected = status?.connected === true;
              const sourceLabel = status?.source === "auth0" ? "Sesión actual con Auth0" : status?.source === "linked" ? "Vinculada al perfil" : "No conectada";
              return <article className={`account-social-card${isConnected ? " is-connected" : ""}`} key={provider} aria-label={`${label}: ${sourceLabel}`}>
                <div className="account-social-card__top"><span className="account-social-card__brand">{brand && <OfficialBrandIcon brand={brand} size={22} decorative={false} />}<strong>{label}</strong></span><span className={`account-social-card__state${isConnected ? " is-connected" : ""}`}><span aria-hidden="true" />{isConnected ? "Conectada" : "No conectada"}</span></div>
                <p>{description}</p><small>{connectionStatus.isLoading ? "Comprobando estado…" : sourceLabel}</small><time className="account-social-card__sync" dateTime={status?.lastSyncedAt ?? undefined}>{status?.lastSyncedAt ? `Última sincronización: ${formatConnectionSyncTime(status.lastSyncedAt)}` : "Última sincronización: —"}</time>
                {!isConnected && <a className="account-action" href={auth0LinkHref(provider)}><Link2 size={15} /> Vincular {label} con Auth0 <ArrowUpRight size={14} /></a>}
              </article>;
            })}
          </div>
        </section>

        <section className="account-section" aria-labelledby="identity-title"><div className="account-section__heading"><div><p className="account-profile__label">ACCESOS</p><h2 id="identity-title">Métodos vinculados</h2><p className="account-section__intro">Administra cómo entrar a tu cuenta. El primero que vinculaste es el método principal; los demás funcionan como accesos alternativos.</p></div><BadgeCheck size={22} aria-hidden="true" /></div>
          <div className="account-access-summary" aria-label="Resumen de vinculaciones">
            <div className="account-access-summary__count"><span>VINCULACIONES</span><strong>{linkedCount} <small>/ {providerCount}</small></strong><em>{linkedCount === 1 ? "método conectado" : "métodos conectados"}</em></div>
            <div className="account-access-summary__primary"><span>MÉTODO PRINCIPAL</span><strong>{primaryProvider ? labels[primaryProvider] : "Sin definir"}</strong><em>Se conserva mientras tengas un acceso activo.</em></div>
            <div className="account-access-summary__bar" aria-hidden="true"><span style={{ width: `${Math.min(100, (linkedCount / providerCount) * 100)}%` }} /></div>
          </div>
          <div className="account-identity-list" aria-label="Identidades vinculadas">
            <div className="account-identity"><div><strong>Perfil actual</strong><small>{profileName}{user.email ? ` · ${user.email}` : ""}</small></div><span className="account-status"><Check size={14} /> Activo</span></div>
            {providers.map((provider, index) => linkedProviders.has(provider) ? <div className="account-identity account-identity--linked" key={provider}><div className="account-identity__leading"><span className="account-identity__index">{String(index + 1).padStart(2, "0")}</span><div><div className="account-identity__title"><strong>{labels[provider]}</strong>{provider === primaryProvider && <span className="account-role account-role--primary">Principal</span>}</div><small>{provider === primaryProvider ? "Método principal de acceso" : "Método secundario disponible"}</small></div></div><div className="account-identity__actions"><span className="account-status" role="status"><BadgeCheck size={15} aria-hidden="true" /> Vinculada</span>{provider === "discord" && <a className="account-action" href="/api/auth/discord/start?mode=link"><ArrowUpRight size={16} /> Actualizar desde Discord</a>}<button type="button" className="account-action account-action--danger" aria-label={`Desvincular cuenta de ${labels[provider]}`} onClick={() => handleUnlink(provider)} disabled={unlink.isPending || linkedCount <= 1} title={linkedCount <= 1 ? "Conserva al menos un método de acceso" : undefined}><Unlink size={16} aria-hidden="true" /> {unlink.isPending ? "Desvinculando..." : linkedCount <= 1 ? "Método necesario" : "Desvincular"}</button></div></div> : <div className="account-identity" key={provider}><div className="account-identity__leading"><span className="account-identity__index">{String(index + 1).padStart(2, "0")}</span><div><div className="account-identity__title"><strong>{labels[provider]}</strong><span className="account-role">Disponible</span></div><small>{providerDescriptions[provider]}</small></div></div><a className="account-action" href={auth0LinkHref(provider)}><Link2 size={16} /> Vincular {labels[provider]} con Auth0 <ArrowUpRight size={14} /></a></div>)}
          </div>
          <div className="account-access-note"><ShieldCheck size={16} aria-hidden="true" /><p>Conserva al menos un método para no perder el acceso. Si una cuenta ya pertenece a otro perfil, la vinculación se rechaza automáticamente sin modificar tus datos.</p></div>
        </section>

        <section className="account-session" aria-label="Controles de sesión"><AlertDialog><AlertDialogTrigger asChild><button type="button" className="account-logout"><LogOut size={16} /> Cerrar sesión</button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Cerrar sesión?</AlertDialogTitle><AlertDialogDescription>Tu cuenta y sus credenciales vinculadas permanecerán guardadas. Solo cerrarás esta sesión en el dispositivo actual.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={async () => { await logout(); window.sessionStorage.removeItem("ruitzolive-profile-toggle"); navigate("/login"); }}>Cerrar sesión</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></section>

        <section className="account-danger" aria-labelledby="danger-title"><div><p className="account-profile__label">ZONA DE ALTO RIESGO</p><h2 id="danger-title"><ShieldAlert size={20} /> Eliminar cuenta</h2><p>Esta acción elimina definitivamente tu perfil, sus métodos vinculados y sus datos de personalización. No borra tus cuentas de Google o Discord ni sus credenciales externas.</p></div>
          <AlertDialog><AlertDialogTrigger asChild><button type="button" className="account-action account-action--delete"><Trash2 size={16} /> Eliminar mi cuenta</button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Eliminar la cuenta de forma definitiva</AlertDialogTitle><AlertDialogDescription>Esta operación no puede deshacerse desde el sitio. Para continuar, escribe exactamente <strong>{DELETE_CONFIRMATION}</strong>.</AlertDialogDescription></AlertDialogHeader><input className="account-confirm-input" value={deleteConfirmation} onChange={event => setDeleteConfirmation(event.target.value)} placeholder={DELETE_CONFIRMATION} aria-label="Confirmación para eliminar cuenta" /><AlertDialogFooter><AlertDialogCancel onClick={() => setDeleteConfirmation("")}>Cancelar</AlertDialogCancel><AlertDialogAction className="account-delete-confirm" disabled={deleteConfirmation !== DELETE_CONFIRMATION || deleteAccount.isPending} onClick={handleDelete}>{deleteAccount.isPending ? "Eliminando..." : "Eliminar definitivamente"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
        </section>
      </section>
    </main>
    <SiteFooter description="Gestiona tus accesos y perfil del archivo RuitzoLIVE." backHref="/" backLabel="Volver al inicio ↑" />
  </div>;
}

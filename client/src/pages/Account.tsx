import { ArrowLeft, ArrowUpRight, BadgeCheck, Check, ImagePlus, Link2, LoaderCircle, LogOut, ShieldAlert, ShieldCheck, Trash2, Unlink, UserRound, X } from "lucide-react";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import SiteFooter from "@/components/SiteFooter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const asset = { mark: "/manus-storage/ruitzolive-mark_df40bd4d.png", texture: "/manus-storage/ruitzolive-card-texture_3a122d95.png" };
const labels: Record<string, string> = { google: "Google", discord: "Discord" };
const providers = ["google", "discord"] as const;
const DELETE_CONFIRMATION = "ELIMINAR MI CUENTA";
type Provider = (typeof providers)[number];

function initials(value?: string | null) {
  return (value ?? "R").trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "R";
}

export default function Account() {
  const [, navigate] = useLocation();
  const { user, loading, logout } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/login" });
  const utils = trpc.useUtils();
  const identities = trpc.auth.identities.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const profile = trpc.auth.profile.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const unlink = trpc.auth.unlinkIdentity.useMutation({ onSuccess: () => { identities.refetch(); profile.refetch(); } });
  const updateProfile = trpc.auth.updateProfile.useMutation({ onSuccess: () => { profile.refetch(); utils.auth.me.invalidate(); } });
  const uploadImage = trpc.auth.uploadProfileImage.useMutation({ onSuccess: () => { profile.refetch(); utils.auth.me.invalidate(); } });
  const resetImage = trpc.auth.resetProfileImage.useMutation({ onSuccess: () => { profile.refetch(); utils.auth.me.invalidate(); } });
  const selectAvatarSource = trpc.auth.selectAvatarSource.useMutation({ onSuccess: () => { profile.refetch(); utils.auth.me.invalidate(); } });
  const gravatar = trpc.auth.checkGravatar.useQuery(undefined, { enabled: false, retry: false });
  const deleteAccount = trpc.auth.deleteAccount.useMutation();
  const avatarInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [nickname, setNickname] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linked = params.get("linked");
    if (linked && linked in labels) setNotice(`Tu cuenta de ${labels[linked]} quedó vinculada a este perfil.`);
    const error = params.get("authError");
    if (error === "google_already_linked") setNotice("Esa cuenta de Google ya está vinculada a otro perfil. No hicimos cambios.");
    if (error === "discord_already_linked") setNotice("Esa cuenta de Discord ya está vinculada a otro perfil. No hicimos cambios.");
    if (error === "google_link_requires_session" || error === "discord_link_requires_session") setNotice("Debes mantener tu sesión activa para vincular una cuenta.");
    if (params.has("linked") || params.has("authError")) window.history.replaceState({}, "", "/cuenta");
  }, []);

  useEffect(() => {
    if (!profile.data) return;
    setDisplayName(profile.data.displayName ?? profile.data.name ?? "");
    setNickname(profile.data.nickname ?? "");
    window.sessionStorage.setItem("ruitzolive-profile-toggle", JSON.stringify({ avatarUrl: profile.data.avatarUrl ?? null, signedIn: true }));
  }, [profile.data]);

  if (loading || !user || profile.isLoading) return <div className="site-shell login-page"><main className="login-main"><section className="login-card"><LoaderCircle className="login-spinner" aria-label="Cargando cuenta" /></section></main></div>;

  const linkedProviders = new Set((identities.data ?? []).map(identity => identity.provider));
  const profileName = profile.data?.displayName || profile.data?.name || user.name || "Usuario de RuitzoLIVE";
  const profileAvatar = profile.data?.avatarUrl;
  const avatarSources = profile.data?.availableAvatarSources ?? [];
  const isSaving = updateProfile.isPending || uploadImage.isPending || resetImage.isPending || selectAvatarSource.isPending;

  const handleUnlink = async (provider: Provider) => {
    if (!window.confirm(`¿Desvincular ${labels[provider]} de este perfil? Podrás volver a vincularlo después.`)) return;
    try { await unlink.mutateAsync({ provider }); setNotice(`${labels[provider]} fue desvinculado de este perfil.`); }
    catch { setNotice(`No se pudo desvincular ${labels[provider]}. Conservamos la cuenta sin cambios.`); }
  };

  const handleImage = async (event: ChangeEvent<HTMLInputElement>, kind: "avatar" | "banner") => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!/image\/(png|jpeg|webp)/.test(file.type) || file.size > 2 * 1024 * 1024) {
      setNotice("Usa una imagen PNG, JPG o WebP de hasta 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try { await uploadImage.mutateAsync({ kind, dataUrl: String(reader.result) }); setNotice(kind === "avatar" ? "Tu foto de perfil fue actualizada." : "Tu banner fue actualizado."); }
      catch { setNotice("No pudimos guardar la imagen. Tu perfil anterior sigue intacto."); }
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarSource = async (source: "google" | "discord" | "gravatar" | "custom") => {
    try {
      await selectAvatarSource.mutateAsync({ source });
      const sourceName = source === "gravatar" ? "Gravatar" : source === "custom" ? "tu imagen personalizada" : labels[source];
      setNotice(`Ahora usarás la foto de ${sourceName}.`);
    } catch {
      setNotice("Esa foto ya no está disponible. Conservamos tu imagen actual sin cambios.");
    }
  };

  const handleGravatarCheck = async () => {
    const result = await gravatar.refetch();
    setNotice(result.data?.available
      ? "Encontramos una foto Gravatar. Ya puedes seleccionarla como fuente de avatar."
      : "No encontramos una foto Gravatar apta para este perfil. No hicimos cambios.");
  };

  const handleDelete = async () => {
    try {
      await deleteAccount.mutateAsync({ confirmation: DELETE_CONFIRMATION });
      window.sessionStorage.removeItem("manus-cookie");
      window.sessionStorage.removeItem("ruitzolive-profile-toggle");
      window.location.assign("/");
    } catch {
      setNotice("No fue posible eliminar la cuenta. No se borró ningún dato.");
    }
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
        <p className="login-card__intro">Personaliza tu perfil y administra tus accesos. Una identidad ya vinculada a otro perfil se rechaza automáticamente para evitar cuentas duplicadas.</p>
        {notice && <div className="auth-notice" role="status"><Check size={16} /> {notice}<button type="button" onClick={() => setNotice(null)} aria-label="Cerrar aviso"><X size={15} /></button></div>}

        <section className="account-profile" aria-labelledby="profile-customization-title">
          <div className="account-banner" style={profile.data?.bannerUrl ? { backgroundImage: `linear-gradient(90deg, rgba(16,16,16,.72), rgba(16,16,16,.25)), url(${profile.data.bannerUrl})` } : undefined}>
            <button type="button" className="account-image-action" onClick={() => bannerInput.current?.click()} disabled={isSaving}><ImagePlus size={15} /> Cambiar banner</button>
            {profile.data?.bannerUrl && <button type="button" className="account-image-action account-image-action--ghost" onClick={() => resetImage.mutate({ kind: "banner" })} disabled={isSaving}>Quitar</button>}
          </div>
          <input ref={bannerInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={event => handleImage(event, "banner")} />
          <div className="account-profile__identity">
            <button type="button" className="account-avatar account-avatar--editable" onClick={() => avatarInput.current?.click()} aria-label="Cambiar foto de perfil" disabled={isSaving}>
              {profileAvatar ? <img src={profileAvatar} alt="" /> : <span>{initials(profileName)}</span>}<span className="account-avatar__edit"><ImagePlus size={14} /></span>
            </button>
            <input ref={avatarInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={event => handleImage(event, "avatar")} />
            <div><p className="account-profile__label" id="profile-customization-title">IDENTIDAD VISIBLE</p><h2>{profileName}</h2><p>{profile.data?.nickname ? `@${profile.data.nickname}` : "Sin apodo visible"}</p></div>
          </div>
          <form className="account-profile-form" onSubmit={async event => { event.preventDefault(); try { await updateProfile.mutateAsync({ displayName, nickname }); setNotice("Tu perfil fue guardado."); } catch { setNotice("No pudimos guardar los cambios. Tu perfil anterior sigue intacto."); } }}>
            <label>Nombre visible<input value={displayName} onChange={event => setDisplayName(event.target.value)} maxLength={100} placeholder="Tu nombre" /></label>
            <label>Apodo<input value={nickname} onChange={event => setNickname(event.target.value)} maxLength={60} placeholder="Alias opcional" /></label>
            <div className="account-form-actions"><button type="submit" className="account-action" disabled={isSaving || updateProfile.isPending}>{updateProfile.isPending ? "Guardando..." : "Guardar perfil"}</button>{profile.data?.avatarSource === "custom" && <button type="button" className="account-text-button" onClick={() => resetImage.mutate({ kind: "avatar" })} disabled={isSaving}>Usar foto del proveedor</button>}</div>
          </form>
          <section className="account-avatar-sources" aria-labelledby="avatar-source-title">
            <div><p className="account-profile__label">ORIGEN DE LA FOTO</p><h3 id="avatar-source-title">Elige una imagen disponible</h3></div>
            <div className="account-avatar-sources__choices">
              {avatarSources.map(source => <button type="button" key={source.provider} className={`account-avatar-source${profile.data?.avatarSource === source.provider ? " is-active" : ""}`} onClick={() => handleAvatarSource(source.provider as Provider)} disabled={isSaving} aria-pressed={profile.data?.avatarSource === source.provider}><img src={source.avatarUrl} alt="" /><span>{source.label}</span>{profile.data?.avatarSource === source.provider && <Check size={14} aria-label="Seleccionada" />}</button>)}
              {profile.data?.avatarKey && profile.data?.customAvatarUrl && <button type="button" className={`account-avatar-source${profile.data?.avatarSource === "custom" ? " is-active" : ""}`} onClick={() => handleAvatarSource("custom")} disabled={isSaving} aria-pressed={profile.data?.avatarSource === "custom"}><img src={profile.data.customAvatarUrl} alt="" /><span>Personalizada</span>{profile.data?.avatarSource === "custom" && <Check size={14} aria-label="Seleccionada" />}</button>}
              {gravatar.data?.available ? <button type="button" className={`account-avatar-source${profile.data?.avatarSource === "gravatar" ? " is-active" : ""}`} onClick={() => handleAvatarSource("gravatar")} disabled={isSaving} aria-pressed={profile.data?.avatarSource === "gravatar"}><span className="account-avatar-source__mono">G</span><span>Gravatar</span>{profile.data?.avatarSource === "gravatar" && <Check size={14} aria-label="Seleccionada" />}</button> : <button type="button" className="account-avatar-source account-avatar-source--check" onClick={handleGravatarCheck} disabled={gravatar.isFetching || isSaving}><span className="account-avatar-source__mono">G</span><span>{gravatar.isFetching ? "Buscando…" : "Comprobar Gravatar"}</span></button>}
            </div>
            <p className="account-avatar-sources__privacy">Solo se muestran fotos que existan en tus identidades vinculadas. Gravatar se consulta únicamente si lo solicitas y no guardamos su hash.</p>
          </section>
        </section>

        <section className="account-section" aria-labelledby="identity-title"><div className="account-section__heading"><div><p className="account-profile__label">ACCESOS</p><h2 id="identity-title">Métodos vinculados</h2></div><BadgeCheck size={22} aria-hidden="true" /></div>
          <div className="account-identity-list" aria-label="Identidades vinculadas">
            <div className="account-identity"><div><strong>Perfil actual</strong><small>{profileName}{user.email ? ` · ${user.email}` : ""}</small></div><span className="account-status"><Check size={14} /> Activo</span></div>
            {providers.map(provider => linkedProviders.has(provider) ? <div className="account-identity" key={provider}><div><strong>{labels[provider]}</strong><small>Cuenta de {labels[provider]} vinculada</small></div><button type="button" className="account-action account-action--danger" onClick={() => handleUnlink(provider)} disabled={unlink.isPending}><Unlink size={16} /> {unlink.isPending ? "Desvinculando..." : "Desvincular"}</button></div> : <div className="account-identity" key={provider}><div><strong>{labels[provider]}</strong><small>No vinculada a este perfil</small></div><a className="account-action" href={`/api/auth/${provider}/start?mode=link`}><Link2 size={16} /> Vincular {labels[provider]} <ArrowUpRight size={14} /></a></div>)}
          </div>
          <div className="login-legal"><ShieldCheck size={16} aria-hidden="true" /><p>Tu sesión se mantiene hasta que elijas cerrarla. Vincular un proveedor no reemplaza tu sesión actual; si ya pertenece a otro perfil, se conserva sin cambios.</p></div>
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

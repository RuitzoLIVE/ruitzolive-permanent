import React, { useEffect, useState } from "react";
import { ArrowUpRight, Bell, Check, ChevronDown, ChevronUp, Flag as FlagIcon, Link2, MessageCircle, MoreHorizontal, Pencil, Reply, Send, ThumbsDown, ThumbsUp, Trash2, UserRound, X } from "lucide-react";
import { navigateToLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import BrandMark from "@/components/BrandMark";
import SiteFooter from "@/components/SiteFooter";
import GifPicker, { type GifItem } from "@/components/GifPicker";
import CommunityMediaPicker from "@/components/CommunityMediaPicker";
import type { CommunityMedia } from "@/lib/communityMedia";
import { searchGifs } from "@/lib/gifSearch";
import { trpc } from "@/lib/trpc";

function formatCommentDate(value: Date | string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

type CommunityAuthor = { publicId?: number; displayName: string | null; nickname: string | null; name: string | null; avatarUrl: string | null };

function getAuthorName(author: CommunityAuthor) {
  return author.nickname || author.displayName || author.name || "Miembro de la comunidad";
}

function getPublicHandle(author: CommunityAuthor) {
  return author.nickname || author.publicId || author.displayName || author.name || "perfil";
}

function getCommunityErrorMessage(message: string) {
  if (message === "COMMENT_RATE_LIMIT") return "Espera unos segundos antes de publicar otro comentario.";
  if (message === "COMMENT_DUPLICATE") return "Ese comentario ya fue publicado recientemente.";
  if (message === "COMMENT_PARENT_NOT_FOUND") return "El hilo al que intentas responder ya no existe.";
  return message;
}

function CommentGif({ gif }: { gif: GifItem }) {
  return <figure className="community-comment__gif"><a href={gif.attributionUrl} target="_blank" rel="noreferrer" aria-label={`Abrir GIF de ${gif.provider === "giphy" ? "GIPHY" : "KLIPY"}`}><img src={gif.mediaUrl} alt={gif.title || "GIF compartido"} loading="lazy" /></a><figcaption>GIF de {gif.provider === "giphy" ? "GIPHY" : "KLIPY"}</figcaption></figure>;
}

function CommentMedia({ media }: { media: CommunityMedia }) {
  return <figure className={`community-comment__media community-comment__media--${media.type}`}>
    {media.type === "video" ? <video src={media.url} controls preload="metadata" aria-label={media.name} /> : <img src={media.url} alt={media.name} loading="lazy" />}
    <figcaption>{media.type === "video" ? "Video" : media.type === "gif" ? "GIF propio" : "Imagen"} · {media.name}</figcaption>
  </figure>;
}

type CommunityComment = {
  id: number;
  parentId: number | null;
  body: string;
  createdAt: Date | string;
  isOwner: boolean;
  replyCount: number;
  voteScore: number;
  myVote: number;
  reactionCounts: Record<string, number>;
  myReactions: string[];
  gif: GifItem | null;
  media: CommunityMedia | null;
  author: CommunityAuthor;
};

function CommentAvatar({ author }: { author: CommunityAuthor }) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [author.avatarUrl]);

  return <div className="community-comment__avatar">
    {author.avatarUrl && !imageFailed
      ? <img src={author.avatarUrl} alt={`Avatar de ${getAuthorName(author)}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />
      : <UserRound size={20} aria-hidden="true" />}
  </div>;
}

type SevenTvEmote = { name: string; url: string; animated: boolean; provider?: "7tv" | "bttv" | "ffz" };

const QUICK_EMOJIS = ["😀", "😂", "😍", "🔥", "👏", "💚", "👀", "✨", "🤣", "😎", "🙏", "🎉"] as const;
const RECENT_EMOTES_STORAGE_KEY = "ruitzo-community-recent-emotes";
const MAX_RECENT_EMOTES = 24;
const PROVIDER_LOGOS = {
  "7tv": "/manus-storage/public/7tv_734d1bd8.svg",
  bttv: "/manus-storage/public/bttv_79c68bd5.png",
  ffz: "/manus-storage/public/ffz_f29d6afd.png",
} as const;

function ProviderMark({ provider }: { provider: "7tv" | "bttv" | "ffz" }) {
  return <img className={`community-provider-mark community-provider-mark--${provider}`} src={PROVIDER_LOGOS[provider]} alt="" width="18" height="18" loading="lazy" />;
}

function readRecentEmotes(): SevenTvEmote[] {
  try {
    const stored = JSON.parse(localStorage.getItem(RECENT_EMOTES_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter((emote): emote is SevenTvEmote => Boolean(emote && typeof emote.name === "string" && typeof emote.url === "string" && typeof emote.animated === "boolean" && (emote.provider === undefined || emote.provider === "7tv" || emote.provider === "bttv" || emote.provider === "ffz"))).slice(0, MAX_RECENT_EMOTES);
  } catch {
    return [];
  }
}

function ComposerTools({ fieldId, value, onChange, sevenTvEmotes, gif, onGifChange, media, onMediaChange }: { fieldId: string; value: string; onChange: (value: string) => void; sevenTvEmotes: SevenTvEmote[]; gif: GifItem | null; onGifChange: (gif: GifItem | null) => void; media: CommunityMedia | null; onMediaChange: (media: CommunityMedia | null) => void }) {
  const [open, setOpen] = useState<"emoji" | "gif" | "recent" | "7tv" | "bttv" | "ffz" | null>(null);
  const [emoteSearch, setEmoteSearch] = useState("");
  const [recentEmotes, setRecentEmotes] = useState<SevenTvEmote[]>(readRecentEmotes);

  const insertAtCursor = (text: string) => {
    const field = document.getElementById(fieldId) as HTMLTextAreaElement | null;
    const start = field?.selectionStart ?? value.length;
    const end = field?.selectionEnd ?? value.length;
    onChange(`${value.slice(0, start)}${text}${value.slice(end)}`);
    window.requestAnimationFrame(() => {
      field?.focus();
      const cursor = start + text.length;
      field?.setSelectionRange(cursor, cursor);
    });
  };
  const selectGif = (next: GifItem | null) => {
    if (next) onMediaChange(null);
    onGifChange(next);
  };
  const selectMedia = (next: CommunityMedia | null) => {
    if (next) onGifChange(null);
    onMediaChange(next);
  };

  const selectProvider = (provider: "recent" | "7tv" | "bttv" | "ffz") => { setOpen(provider); setEmoteSearch(""); };
  const activeProvider = open === "7tv" || open === "bttv" || open === "ffz" ? open : null;
  const visibleEmotes = open === "recent" ? recentEmotes.filter(emote => emote.name.toLowerCase().includes(emoteSearch.trim().toLowerCase())) : activeProvider ? sevenTvEmotes.filter(emote => (activeProvider === "7tv" ? !emote.provider || emote.provider === "7tv" : emote.provider === activeProvider) && emote.name.toLowerCase().includes(emoteSearch.trim().toLowerCase())) : [];
  const rememberEmote = (emote: SevenTvEmote) => {
    setRecentEmotes(current => {
      const next = [emote, ...current.filter(recent => `${recent.provider ?? "7tv"}:${recent.name}` !== `${emote.provider ?? "7tv"}:${emote.name}`)].slice(0, MAX_RECENT_EMOTES);
      localStorage.setItem(RECENT_EMOTES_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };
  const insertEmote = (emote: SevenTvEmote) => { insertAtCursor(`:${emote.name}:`); rememberEmote(emote); };

  return <div className="community-composer-tools">
    <div className="community-composer-tools__buttons">
      <button type="button" aria-expanded={open === "emoji"} onClick={() => setOpen(open === "emoji" ? null : "emoji")}>😀 Emojis</button>
      <button type="button" aria-expanded={open === "gif"} onClick={() => setOpen(open === "gif" ? null : "gif")}>GIFs</button>
      <span className="community-composer-tools__media-control"><CommunityMediaPicker media={media} onChange={selectMedia} /></span>
      <button type="button" aria-expanded={open === "recent" || open === "7tv" || open === "bttv" || open === "ffz"} onClick={() => setOpen(open && open !== "emoji" && open !== "gif" ? null : "7tv")} disabled={sevenTvEmotes.length === 0}>Emotes</button>
    </div>
    {open === "emoji" && <div className="community-composer-tools__panel" aria-label="Emojis disponibles">{QUICK_EMOJIS.map(emoji => <button key={emoji} type="button" aria-label={`Insertar ${emoji}`} onClick={() => insertAtCursor(emoji)}>{emoji}</button>)}</div>}
    {gif && <div className="community-composer-gif-selection"><img src={gif.previewUrl} alt={gif.title} /><span>{gif.provider === "giphy" ? "GIPHY" : "KLIPY"}</span><button type="button" onClick={() => onGifChange(null)}>Quitar GIF</button></div>}
    {open === "gif" && <GifPicker searchGifs={searchGifs} onSelect={selected => { selectGif(selected); setOpen(null); }} onClose={() => setOpen(null)} />}
    {open && open !== "emoji" && open !== "gif" && <div className="community-composer-tools__panel community-composer-tools__panel--7tv" aria-label={`Emotes disponibles de ${open === "recent" ? "uso reciente" : open === "7tv" ? "7TV" : open === "bttv" ? "BetterTTV" : "FrankerFaceZ"}`}><div className="community-emote-provider-tabs" role="tablist" aria-label="Proveedor de emotes"><button key="recent" type="button" role="tab" aria-selected={open === "recent"} className={open === "recent" ? "is-active" : ""} onClick={() => selectProvider("recent")}><span aria-hidden="true">◷</span><span>Recientes</span></button>{([{ id: "7tv", name: "7TV" }, { id: "bttv", name: "BetterTTV" }, { id: "ffz", name: "FrankerFaceZ" }] as const).map(provider => <button key={provider.id} type="button" role="tab" aria-selected={open === provider.id} className={open === provider.id ? "is-active" : ""} onClick={() => selectProvider(provider.id)}><ProviderMark provider={provider.id} /><span>{provider.name}</span></button>)}</div><label className="community-emote-search"><span className="sr-only">Buscar emotes por nombre</span><input type="search" value={emoteSearch} onChange={event => setEmoteSearch(event.target.value)} placeholder="Buscar por nombre…" /></label><div className="community-emote-provider-list">{visibleEmotes.length ? visibleEmotes.map(emote => <button key={`${emote.provider ?? "7tv"}-${emote.name}`} type="button" title={`Insertar ${emote.name}`} aria-label={`Insertar emote ${emote.name}`} onClick={() => insertEmote(emote)}><img src={emote.url} alt={emote.name} /> <span>{emote.name}</span></button>) : <p className="community-emote-empty">{open === "recent" ? "Todavía no has usado emotes." : "No hay emotes que coincidan."}</p>}</div></div>}
  </div>;
}

function extractSevenTvSetId(value: string) {
  const trimmed = value.trim();
  const fromUrl = trimmed.match(/(?:emote-sets|emote-set)\/([0-9A-Za-z]{20,30})/i)?.[1];
  const id = (fromUrl ?? trimmed).toUpperCase();
  return /^[0-9A-Z]{20,30}$/.test(id) ? id : null;
}

function SevenTvSetManager({ setIds, onChange, bttvChannelId, onBttvChannelChange, ffzChannel, onFfzChannelChange, linkedProviders, onImport, importingProvider, onImportChannel, importingChannel }: { setIds: string[]; onChange: (ids: string[]) => void; bttvChannelId: string; onBttvChannelChange: (value: string) => void; ffzChannel: string; onFfzChannelChange: (value: string) => void; linkedProviders: string[]; onImport: (provider: "twitch" | "kick") => void; importingProvider: string | null; onImportChannel: (provider: "twitch" | "kick", catalog: "bttv" | "ffz") => void; importingChannel: string | null }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const addSet = () => {
    const id = extractSevenTvSetId(value);
    if (!id) { setError("Pega un ID o enlace válido de un conjunto 7TV."); return; }
    if (setIds.includes(id)) { setError("Ese conjunto ya está añadido."); return; }
    if (setIds.length >= 5) { setError("Puedes guardar hasta 5 conjuntos."); return; }
    onChange([...setIds, id]);
    setValue("");
    setError("");
  };

  return <div className="community-7tv-sets">
    <div><strong>Fuentes personalizadas de emotes</strong><p>Añade conjuntos 7TV o carga los emotes de un canal específico. BTTV usa el ID numérico de Twitch; FFZ usa el nombre del canal.</p></div>
    <div className="community-7tv-sets__add"><label className="sr-only" htmlFor="community-7tv-set">ID o enlace del conjunto 7TV</label><input id="community-7tv-set" value={value} onChange={event => { setValue(event.target.value); setError(""); }} placeholder="ID o enlace de 7TV" /><button type="button" onClick={addSet}>Añadir</button></div>
    <div className="community-channel-emote-fields"><label><span>BetterTTV — ID de Twitch</span><input value={bttvChannelId} onChange={event => onBttvChannelChange(event.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Ej. 123456789" /></label><label><span>FrankerFaceZ — canal</span><input value={ffzChannel} onChange={event => onFfzChannelChange(event.target.value.replace(/^@/, ""))} placeholder="Ej. ruitzolive" /></label></div>
    {linkedProviders.length > 0 && <div className="community-7tv-sets__imports"><span>Importar conjunto 7TV desde</span>{(["twitch", "kick"] as const).filter(provider => linkedProviders.includes(provider)).map(provider => <button key={`7tv-${provider}`} type="button" onClick={() => onImport(provider)} disabled={importingProvider !== null || importingChannel !== null}>{importingProvider === provider ? "Importando…" : provider === "twitch" ? "Twitch" : "Kick"}</button>)}<span>Canales BTTV / FFZ desde</span>{linkedProviders.includes("twitch") && <><button type="button" onClick={() => onImportChannel("twitch", "bttv")} disabled={importingProvider !== null || importingChannel !== null}>{importingChannel === "twitch-bttv" ? "Importando…" : "BTTV · Twitch"}</button><button type="button" onClick={() => onImportChannel("twitch", "ffz")} disabled={importingProvider !== null || importingChannel !== null}>{importingChannel === "twitch-ffz" ? "Importando…" : "FFZ · Twitch"}</button></>}{linkedProviders.includes("kick") && <button type="button" onClick={() => onImportChannel("kick", "ffz")} disabled={importingProvider !== null || importingChannel !== null}>{importingChannel === "kick-ffz" ? "Importando…" : "FFZ · Kick"}</button>}</div>}
    {error && <p className="community-7tv-sets__error" role="alert">{error}</p>}
    {setIds.length > 0 && <ul>{setIds.map(id => <li key={id}><code>{id}</code><button type="button" aria-label={`Quitar conjunto ${id}`} onClick={() => onChange(setIds.filter(current => current !== id))}><X size={13} /> Quitar</button></li>)}</ul>}
  </div>;
}

export default function Community() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [sort, setSort] = useState<"recent" | "popular" | "replies">("recent");
  const comments = trpc.community.comments.useQuery({ sort });
  const notifications = trpc.community.notifications.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const [customSevenTvSetIds, setCustomSevenTvSetIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("ruitzo-community-7tv-sets") ?? "[]").filter((id: unknown): id is string => typeof id === "string"); }
    catch { return []; }
  });
  const [bttvChannelId, setBttvChannelId] = useState(() => localStorage.getItem("ruitzo-community-bttv-channel") ?? "");
  const [ffzChannel, setFfzChannel] = useState(() => localStorage.getItem("ruitzo-community-ffz-channel") ?? "");
  const identities = trpc.auth.identities.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const [importingProvider, setImportingProvider] = useState<string | null>(null);
  const [importingChannel, setImportingChannel] = useState<string | null>(null);
  const importSevenTvSet = trpc.community.importSevenTvSet.useMutation({
    onMutate: ({ provider }) => setImportingProvider(provider),
    onSuccess: result => {
      setCustomSevenTvSetIds(current => current.includes(result.setId) ? current : [...current, result.setId].slice(-5));
      setImportingProvider(null);
      setFeedback({ type: "success", text: `Conjunto 7TV${result.setName ? ` «${result.setName}»` : ""} importado.` });
    },
    onError: error => { setImportingProvider(null); setFeedback({ type: "error", text: error.message || "No se pudo importar el conjunto 7TV." }); },
  });
  const importChannelEmotes = trpc.community.importChannelEmotes.useMutation({
    onMutate: ({ provider, catalog }) => setImportingChannel(`${provider}-${catalog}`),
    onSuccess: result => {
      if (result.catalog === "bttv" && result.bttvChannelId) setBttvChannelId(result.bttvChannelId);
      if (result.catalog === "ffz" && result.ffzChannel) setFfzChannel(result.ffzChannel);
      setImportingChannel(null);
      setFeedback({ type: "success", text: `${result.catalog === "bttv" ? "BTTV" : "FFZ"} importado desde ${result.sourceProvider === "twitch" ? "Twitch" : "Kick"}.` });
    },
    onError: error => { setImportingChannel(null); setFeedback({ type: "error", text: error.message || "No se pudieron importar los emotes del canal." }); },
  });
  const sevenTvEmotes = trpc.community.sevenTvEmotes.useQuery({ setIds: customSevenTvSetIds, bttvChannelId: bttvChannelId || undefined, ffzChannel: ffzChannel || undefined });
  const emoteCatalog = sevenTvEmotes.data ?? [];
  const utils = trpc.useUtils();
  const reactComment = trpc.community.react.useMutation({ onSuccess: () => utils.community.comments.invalidate(), onError: error => setFeedback({ type: "error", text: error.message }) });
  const voteComment = trpc.community.vote.useMutation({ onSuccess: () => utils.community.comments.invalidate(), onError: error => setFeedback({ type: "error", text: error.message }) });
  const markNotificationRead = trpc.community.markNotificationRead.useMutation({ onSuccess: () => utils.community.notifications.invalidate() });
  const markNotificationsRead = trpc.community.markNotificationsRead.useMutation({ onSuccess: () => utils.community.notifications.invalidate() });
  const addComment = trpc.community.addComment.useMutation({
    onSuccess: async () => {
      setBody("");
      setBodyGif(null);
      setBodyMedia(null);
      setFeedback({ type: "success", text: "Comentario publicado en la comunidad." });
      await utils.community.comments.invalidate();
    },
    onError: error => setFeedback({ type: "error", text: getCommunityErrorMessage(error.message || "No se pudo publicar el comentario.") }),
  });
  const replyComment = trpc.community.replyComment.useMutation({
    onSuccess: async () => {
      setReplyingTo(null);
      setReplyBody("");
      setReplyGif(null);
      setReplyMedia(null);
      setFeedback({ type: "success", text: "Respuesta publicada en el hilo." });
      await utils.community.comments.invalidate();
    },
    onError: error => setFeedback({ type: "error", text: getCommunityErrorMessage(error.message || "No se pudo publicar la respuesta.") }),
  });
  const updateComment = trpc.community.updateComment.useMutation({
    onSuccess: async () => {
      setEditingId(null);
      setEditingBody("");
      setEditingGif(null);
      setEditingMedia(null);
      setFeedback({ type: "success", text: "Comentario actualizado." });
      await utils.community.comments.invalidate();
    },
    onError: error => setFeedback({ type: "error", text: getCommunityErrorMessage(error.message || "No se pudo actualizar el comentario.") }),
  });
  const deleteComment = trpc.community.deleteComment.useMutation({
    onSuccess: async () => {
      setFeedback({ type: "success", text: "Comentario eliminado." });
      await utils.community.comments.invalidate();
    },
    onError: error => setFeedback({ type: "error", text: error.message || "No se pudo eliminar el comentario." }),
  });
  const [body, setBody] = useState("");
  const [bodyGif, setBodyGif] = useState<GifItem | null>(null);
  const [bodyMedia, setBodyMedia] = useState<CommunityMedia | null>(null);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [replyGif, setReplyGif] = useState<GifItem | null>(null);
  const [replyMedia, setReplyMedia] = useState<CommunityMedia | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingBody, setEditingBody] = useState("");
  const [editingGif, setEditingGif] = useState<GifItem | null>(null);
  const [editingMedia, setEditingMedia] = useState<CommunityMedia | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [collapsedThreadIds, setCollapsedThreadIds] = useState<Set<number>>(() => new Set());
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const importProviderSet = (provider: "twitch" | "kick") => importSevenTvSet.mutate({ provider });
  const importProviderChannel = (provider: "twitch" | "kick", catalog: "bttv" | "ffz") => importChannelEmotes.mutate({ provider, catalog });

  useEffect(() => {
    document.title = "Comunidad — RuitzoLIVE";
  }, []);

  useEffect(() => {
    localStorage.setItem("ruitzo-community-7tv-sets", JSON.stringify(customSevenTvSetIds));
  }, [customSevenTvSetIds]);
  useEffect(() => { localStorage.setItem("ruitzo-community-bttv-channel", bttvChannelId); }, [bttvChannelId]);
  useEffect(() => { localStorage.setItem("ruitzo-community-ffz-channel", ffzChannel); }, [ffzChannel]);


  const submitComment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    if (!body.trim() && !bodyGif && !bodyMedia) return;
    addComment.mutate({ body, gif: bodyGif, ...(bodyMedia ? { media: bodyMedia } : {}) });
  };

  const beginEditing = (id: number, currentBody: string, currentGif: GifItem | null, currentMedia: CommunityMedia | null) => {
    setFeedback(null);
    setOpenMenuId(null);
    setReplyingTo(null);
    setEditingId(id);
    setEditingBody(currentBody);
    setEditingGif(currentGif);
    setEditingMedia(currentMedia);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingBody("");
    setEditingGif(null);
    setEditingMedia(null);
  };

  const submitEdit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (editingId === null || (!editingBody.trim() && !editingGif && !editingMedia)) return;
    setFeedback(null);
    updateComment.mutate({ id: editingId, body: editingBody, gif: editingGif, ...(editingMedia ? { media: editingMedia } : {}) });
  };

  const confirmDelete = (id: number) => {
    if (!window.confirm("¿Eliminar este comentario? Esta acción no se puede deshacer.")) return;
    setOpenMenuId(null);
    setFeedback(null);
    deleteComment.mutate({ id });
  };

  const beginReply = (id: number) => {
    setFeedback(null);
    setOpenMenuId(null);
    setEditingId(null);
    setEditingBody("");
    setReplyingTo(id);
    setReplyBody("");
    setReplyGif(null);
    setReplyMedia(null);
  };

  const cancelReply = () => {
    setReplyingTo(null);
    setReplyBody("");
    setReplyGif(null);
    setReplyMedia(null);
  };

  const submitReply = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (replyingTo === null || (!replyBody.trim() && !replyGif && !replyMedia)) return;
    setFeedback(null);
    replyComment.mutate({ parentId: replyingTo, body: replyBody, gif: replyGif, ...(replyMedia ? { media: replyMedia } : {}) });
  };

  const toggleThread = (id: number) => {
    setCollapsedThreadIds(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderCommentBody = (value: string) => {
    const emotesByName = new Map(emoteCatalog.map(emote => [emote.name, emote]));
    return value.split(/(:[A-Za-z0-9_]+:)/g).map((part, index) => {
      const match = /^:([A-Za-z0-9_]+):$/.exec(part);
      const emote = match ? emotesByName.get(match[1]) : undefined;
      return emote ? <img key={`${emote.provider ?? "7tv"}-${emote.name}-${index}`} className="community-comment__emote" src={emote.url} alt={emote.name} title={`Emote ${emote.provider === "bttv" ? "BetterTTV" : emote.provider === "ffz" ? "FrankerFaceZ" : "7TV"}: ${emote.name}`} /> : <React.Fragment key={`${part}-${index}`}>{part}</React.Fragment>;
    });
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
            <span className="community-count">{comments.data?.length ?? 0} comentario{comments.data?.length === 1 ? "" : "s"}</span>
          </div>

          <div className="community-feed-tools">
            <label htmlFor="community-sort">Ordenar conversación</label>
            <select id="community-sort" value={sort} onChange={event => setSort(event.target.value as typeof sort)}>
              <option value="recent">Más recientes</option><option value="popular">Más populares</option><option value="replies">Más respuestas</option>
            </select>
            {isAuthenticated && <><button type="button" className="community-notification-button" onClick={() => markNotificationsRead.mutate()} disabled={markNotificationsRead.isPending}><Check size={15} /> {markNotificationsRead.isPending ? "Marcando…" : "Marcar todas como leídas"} {notifications.data?.filter(item => !item.readAt).length ? `(${notifications.data.filter(item => !item.readAt).length})` : ""}</button><a className="community-notification-center-link" href="/notificaciones"><Bell size={15} /> Ver centro completo</a></>}
          </div>
          {isAuthenticated && notifications.data?.length ? <div className="community-notifications" aria-label="Notificaciones de la comunidad">{notifications.data.slice(0, 3).map(item => <a href={`/comunidad#comment-${item.commentId}`} key={item.id} onClick={() => { if (!item.readAt) markNotificationRead.mutate({ id: item.id }); }}><Bell size={14} /> <span>{item.type === "reply" ? "Respondieron a tu comentario" : "Te mencionaron en un comentario"}{!item.readAt && <strong> · Nueva</strong>}</span></a>)}</div> : null}
          {comments.isLoading && <div className="community-state" role="status">Cargando conversación…</div>}
            {comments.isError && <div className="community-state community-state--error" role="alert">No se pudo cargar la conversación. Inténtalo de nuevo más tarde.</div>}
            {comments.data?.length === 0 && <div className="community-state">Todavía no hay comentarios. Sé la primera persona en abrir la conversación.</div>}
            {comments.data && comments.data.length > 0 && (
            <div className="community-list">
              {(comments.data as CommunityComment[]).filter(comment => comment.parentId === null).map(comment => {
                const renderComment = (current: CommunityComment, depth = 0): React.ReactNode => {
                  const replies = (comments.data as CommunityComment[]).filter(reply => reply.parentId === current.id);
                  return (
                    <React.Fragment key={current.id}>
                      <article id={`comment-${current.id}`} className={`community-comment${depth > 0 ? " community-comment--reply" : ""}`}>
                        <CommentAvatar author={current.author} />
                        <div className="community-comment__body">
                          <div className="community-comment__meta"><a className="community-comment__author-link" href={`/user/${encodeURIComponent(String(getPublicHandle(current.author)))}`}><strong>{getAuthorName(current.author)}</strong></a><time dateTime={new Date(current.createdAt).toISOString()}>{formatCommentDate(current.createdAt)}</time></div>
                          {isAuthenticated && <div className="community-comment__menu-wrap">
                            <button className="community-comment__menu-trigger" type="button" aria-label={`Opciones del comentario de ${getAuthorName(current.author)}`} aria-haspopup="menu" aria-expanded={openMenuId === current.id} onClick={() => setOpenMenuId(openMenuId === current.id ? null : current.id)}><MoreHorizontal size={20} /></button>
                            {openMenuId === current.id && <div className="community-comment__menu" role="menu">
                              {current.isOwner && <button type="button" role="menuitem" onClick={() => beginEditing(current.id, current.body, current.gif, current.media)}><Pencil size={14} /> Editar</button>}
                              {current.isOwner && <button className="community-comment__menu-danger" type="button" role="menuitem" onClick={() => confirmDelete(current.id)} disabled={deleteComment.isPending}><Trash2 size={14} /> Eliminar</button>}
                            </div>}
                          </div>}
                          {editingId === current.id ? (
                            <form className="community-comment__edit" onSubmit={submitEdit}>
                              <label className="sr-only" htmlFor={`community-edit-${current.id}`}>Editar comentario</label>
                              <ComposerTools fieldId={`community-edit-${current.id}`} value={editingBody} onChange={setEditingBody} sevenTvEmotes={emoteCatalog} gif={editingGif} onGifChange={setEditingGif} media={editingMedia} onMediaChange={setEditingMedia} />
                              <textarea id={`community-edit-${current.id}`} value={editingBody} onChange={event => setEditingBody(event.target.value)} maxLength={1000} required={!editingGif && !editingMedia} />
                              <div className="community-comment__edit-footer"><span>{editingBody.length}/1000</span><div className="community-comment__edit-actions"><button type="button" onClick={cancelEditing} disabled={updateComment.isPending}><X size={14} /> Cancelar</button><button type="submit" disabled={updateComment.isPending || (!editingBody.trim() && !editingGif && !editingMedia)}><Check size={14} /> {updateComment.isPending ? "Guardando…" : "Guardar"}</button></div></div>
                            </form>
                          ) : <>{current.body && <p>{renderCommentBody(current.body)}</p>}{current.gif && <CommentGif gif={current.gif} />}{current.media && <CommentMedia media={current.media} />}</>}
                          {editingId !== current.id && <div className="community-comment__engagement">
                            <button type="button" aria-label={`Me gusta el comentario ${current.id}`} className={current.myVote === 1 ? "is-active" : ""} onClick={() => voteComment.mutate({ commentId: current.id, value: 1 })}><ThumbsUp size={14} /> {current.voteScore}</button>
                            <button type="button" aria-label={`No me gusta el comentario ${current.id}`} className={current.myVote === -1 ? "is-active" : ""} onClick={() => voteComment.mutate({ commentId: current.id, value: -1 })}><ThumbsDown size={14} /></button>
                            {QUICK_EMOJIS.slice(0, 6).map(emoji => <button type="button" key={emoji} className={(current.myReactions ?? []).includes(emoji) ? "is-active" : ""} aria-label={`Reaccionar con ${emoji}`} onClick={() => reactComment.mutate({ commentId: current.id, reaction: emoji })}>{emoji} {(current.reactionCounts ?? {})[emoji] ? (current.reactionCounts ?? {})[emoji] : ""}</button>)}
                            <button type="button" aria-label={`Copiar enlace al comentario ${current.id}`} onClick={() => { void navigator.clipboard?.writeText(`${window.location.origin}/comunidad#comment-${current.id}`); setFeedback({ type: "success", text: "Enlace del comentario copiado." }); }}><Link2 size={14} /> Enlace</button>
                            <a href={`/reportes?comment=${current.id}`} aria-label={`Denunciar comentario ${current.id}`}><FlagIcon /> Denunciar</a>
                          </div>}
                          {editingId !== current.id && (isAuthenticated || replies.length > 0) && <div className="community-comment__thread-actions">{isAuthenticated && <button className="community-comment__reply-action" type="button" onClick={() => beginReply(current.id)}><Reply size={14} /> Responder</button>}{replies.length > 0 && <><span className="community-comment__reply-count" aria-label={`${replies.length} ${replies.length === 1 ? "respuesta" : "respuestas"}`}>{replies.length} {replies.length === 1 ? "respuesta" : "respuestas"}</span><button className="community-comment__thread-toggle" type="button" aria-expanded={!collapsedThreadIds.has(current.id)} onClick={() => toggleThread(current.id)}>{collapsedThreadIds.has(current.id) ? <><ChevronDown size={14} /> Mostrar respuestas</> : <><ChevronUp size={14} /> Ocultar respuestas</>}</button></>}</div>}
                          {replyingTo === current.id && <form className="community-comment__reply-form" onSubmit={submitReply}>
                            <label htmlFor={`community-reply-${current.id}`}>Responder a {getAuthorName(current.author)}</label>
                            <ComposerTools fieldId={`community-reply-${current.id}`} value={replyBody} onChange={setReplyBody} sevenTvEmotes={emoteCatalog} gif={replyGif} onGifChange={setReplyGif} media={replyMedia} onMediaChange={setReplyMedia} />
                            <textarea id={`community-reply-${current.id}`} value={replyBody} onChange={event => setReplyBody(event.target.value)} maxLength={1000} placeholder="Escribe una respuesta…" required={!replyGif && !replyMedia} />
                            <div className="community-comment__edit-footer"><span>{replyBody.length}/1000</span><div className="community-comment__edit-actions"><button type="button" onClick={cancelReply} disabled={replyComment.isPending}><X size={14} /> Cancelar</button><button type="submit" disabled={replyComment.isPending || (!replyBody.trim() && !replyGif && !replyMedia)}><Reply size={14} /> {replyComment.isPending ? "Publicando…" : "Responder"}</button></div></div>
                          </form>}
                        </div>
                      </article>
                      {replies.length > 0 && !collapsedThreadIds.has(current.id) && <div className="community-comment__replies">{replies.map(reply => renderComment(reply, depth + 1))}</div>}
                    </React.Fragment>
                  );
                };
                return renderComment(comment);
              })}
            </div>
            )}
        </section>

        <section className="community-compose" aria-labelledby="community-compose-title">
          <div className="community-compose__intro">
            <p className="section-kicker"><span className="register-dot" /> PARTICIPA</p>
            <h2 id="community-compose-title">Deja tu marca.</h2>
            <p>Tu comentario se publica con el nombre y avatar de tu perfil activo. No se permiten HTML ni scripts: el texto se muestra como texto plano.</p>
            <SevenTvSetManager setIds={customSevenTvSetIds} onChange={setCustomSevenTvSetIds} bttvChannelId={bttvChannelId} onBttvChannelChange={setBttvChannelId} ffzChannel={ffzChannel} onFfzChannelChange={setFfzChannel} linkedProviders={(identities.data ?? []).map(identity => identity.provider)} onImport={importProviderSet} importingProvider={importingProvider} onImportChannel={importProviderChannel} importingChannel={importingChannel} />
          </div>
          {authLoading ? <div className="community-state" role="status">Comprobando tu sesión…</div> : isAuthenticated ? (
            <form className="community-form" onSubmit={submitComment}>
              <label htmlFor="community-comment">Comentario</label>
              <ComposerTools fieldId="community-comment" value={body} onChange={setBody} sevenTvEmotes={emoteCatalog} gif={bodyGif} onGifChange={setBodyGif} media={bodyMedia} onMediaChange={setBodyMedia} />
              <textarea id="community-comment" value={body} onChange={event => setBody(event.target.value)} maxLength={1000} placeholder="¿Qué te dejó este archivo?" required={!bodyGif && !bodyMedia} />
              <div className="community-form__footer"><span>{body.length}/1000</span><button className="button button--lime" type="submit" disabled={addComment.isPending || (!body.trim() && !bodyGif && !bodyMedia)}>{addComment.isPending ? "Publicando…" : "Publicar comentario"} <Send size={16} /></button></div>
              {feedback && <p className={`community-feedback community-feedback--${feedback.type}`} role={feedback.type === "error" ? "alert" : "status"}>{feedback.text}</p>}
            </form>
          ) : (
            <div className="community-login-prompt"><p>Inicia sesión con cualquiera de los métodos disponibles para participar.</p><a className="button button--lime" href="/login" onClick={event => { event.preventDefault(); navigateToLogin(); }}>Iniciar sesión <ArrowUpRight size={16} /></a></div>
          )}
        </section>
      </main>
      <SiteFooter description="El archivo también conversa." />
    </div>
  );
}

import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { parse as parseCookieHeader } from "cookie";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { ENV } from "./_core/env";
import { z } from "zod";
import { createCommunityComment, deleteCommunityComment, deletePublicAccount, getAccountIdentities, getAccountProfile, getCommunityComments, getGravatarUrl, getSiteIncidents, toggleCommunityReaction, setCommunityVote, getCommunityNotifications, markCommunityNotificationRead, markCommunityNotificationsRead, createCommunityReport, getCommunityReports, getPublicCommunityProfile, getSiteVisitCount, recordSiteVisit, revokeAuthSessionsForUser, unlinkAccountIdentity, updateAccountProfile, updateCommunityComment, type CommunityGifInput } from "./db";
import { storagePut } from "./storage";
import { getSpotifyPlaylists } from "./spotifyPlaylists";
import { sdk } from "./_core/sdk";
import { getProviderHealth, PROVIDER_HEALTH_MANUAL_MIN_AGE_MS } from "./providerHealth";
import { getBloggerPosts } from "./bloggerFeed";
import { getSevenTvEmotes, getSevenTvSetForPlatform } from "./sevenTv";
import type { CommunityMediaInput } from "./communityMedia";
import { getAuth0SocialProvider } from "./_core/context";
import { getSpotifyListeningStats } from "./spotifyStats";

const periodSchema = z.enum(["7day", "1month", "12month"]);

export const VISIT_DEDUP_COOKIE = "ruitzo_visit_seen";
const VISIT_DEDUP_WINDOW_MS = 30 * 60 * 1000;

export function shouldCountVisit(cookieHeader?: string) {
  return !parseCookieHeader(cookieHeader ?? "")[VISIT_DEDUP_COOKIE];
}

export function getAuthenticationStatus(configuredProviders: readonly boolean[]) {
  return configuredProviders.every(Boolean) ? "operational" as const : "degraded" as const;
}

type LastfmResponse = Record<string, any>;
type LastfmPayload = LastfmResponse & { error?: number; message?: string };

class LastfmRequestError extends Error {
  constructor(
    public readonly method: string,
    public readonly httpStatus: number,
    public readonly lastfmCode?: number,
    public readonly lastfmMessage?: string,
  ) {
    super(lastfmMessage ?? `Last.fm request failed (${httpStatus})`);
    this.name = "LastfmRequestError";
  }
}

const LASTFM_ERROR_HINTS: Record<number, string> = {
  4: "La solicitud requiere autenticación o permisos adicionales.",
  6: "Faltan parámetros requeridos para la solicitud.",
  10: "La API key es inválida.",
  11: "Last.fm informa que el servicio está temporalmente fuera de línea.",
  16: "Last.fm informa que el servicio no está disponible temporalmente.",
  26: "La API key está suspendida.",
  29: "Se excedió el límite de solicitudes desde esta IP.",
};

const RETRYABLE_LASTFM_CODES = new Set([11, 16, 29]);
const LASTFM_MAX_ATTEMPTS = 3;

const PROFILE_IMAGE_MAX_BYTES = 2 * 1024 * 1024;
const profileImageInput = z.object({
  kind: z.enum(["avatar", "banner"]),
  dataUrl: z.string().min(32).max(3_000_000),
});
const avatarSourceInput = z.object({ source: z.enum(["google", "discord", "twitch", "kick", "gravatar", "custom"]) });
const communityMediaInput = z.object({
  type: z.enum(["image", "gif", "video"]),
  key: z.string().regex(/^community-media\/[A-Za-z0-9._-]{20,255}$/),
  url: z.string().regex(/^\/manus-storage\/community-media\//),
  name: z.string().trim().min(1).max(120),
  mimeType: z.enum(["image/png", "image/jpeg", "image/webp", "image/gif", "video/mp4", "video/webm"]),
  size: z.number().int().positive().max(25 * 1024 * 1024),
}).nullable().optional();
const profileSaveInput = z.object({
  displayName: z.string().trim().max(100).optional(),
  nickname: z.string().trim().max(60).optional(),
  avatarSource: z.enum(["google", "discord", "twitch", "kick", "gravatar", "custom"]).nullable().optional(),
  discordAvatarDecorationEnabled: z.boolean().optional(),
});
function decodeProfileImage(dataUrl: string) {
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new Error("UNSUPPORTED_IMAGE");
  const bytes = Buffer.from(match[2], "base64");
  if (!bytes.length || bytes.length > PROFILE_IMAGE_MAX_BYTES) throw new Error("IMAGE_TOO_LARGE");
  const extension = match[1] === "image/jpeg" ? "jpg" : match[1].split("/")[1];
  return { bytes, contentType: match[1], extension };
}

async function hasGravatar(email: string): Promise<boolean> {
  try {
    const response = await fetch(getGravatarUrl(email), { method: "HEAD", redirect: "follow" });
    return response.ok && (response.headers.get("content-type") ?? "").startsWith("image/");
  } catch {
    return false;
  }
}

async function assertAvatarSourceAvailable(
  profile: Awaited<ReturnType<typeof getAccountProfile>>,
  source: z.infer<typeof avatarSourceInput>["source"],
) {
  if (!profile) throw new Error("PROFILE_NOT_FOUND");
  if (source === "custom") {
    if (!profile.avatarKey || !profile.customAvatarUrl) throw new Error("CUSTOM_AVATAR_UNAVAILABLE");
    return;
  }
  if (source === "gravatar") {
    if (!profile.email || !(await hasGravatar(profile.email))) throw new Error("GRAVATAR_UNAVAILABLE");
    return;
  }
  if (!profile.identities.some(identity => identity.provider === source && Boolean(identity.providerAvatarUrl))) {
    throw new Error("AVATAR_SOURCE_UNAVAILABLE");
  }
}
const LASTFM_RETRY_DELAYS_MS = [350, 900] as const;

function shouldRetryLastfm(error: unknown): error is LastfmRequestError {
  if (!(error instanceof LastfmRequestError)) return false;
  return RETRYABLE_LASTFM_CODES.has(error.lastfmCode ?? -1)
    || [429, 502, 503, 504].includes(error.httpStatus);
}

function wait(ms: number) {
  return new Promise<void>(resolve => setTimeout(resolve, ms));
}

async function lastfm(method: string, period?: string): Promise<LastfmResponse> {
  if (!ENV.lastfmApiKey) {
    throw new Error("LASTFM_API_KEY is not configured");
  }

  const url = new URL("https://ws.audioscrobbler.com/2.0/");
  url.searchParams.set("method", method);
  url.searchParams.set("user", "Ruitzo");
  url.searchParams.set("api_key", ENV.lastfmApiKey);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "8");
  if (period) url.searchParams.set("period", period);

  for (let attempt = 1; attempt <= LASTFM_MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "RuitzoLIVE/1.0 (+https://ruitzolive.blogspot.com)",
        },
        signal: AbortSignal.timeout(8_000),
      });
      let payload: LastfmPayload = {};
      try {
        payload = await response.json() as LastfmPayload;
      } catch {
        throw new LastfmRequestError(method, response.status, undefined, "Last.fm devolvió una respuesta no JSON");
      }

      if (!response.ok || payload.error) {
        throw new LastfmRequestError(
          method,
          response.status,
          payload.error,
          payload.message ?? (payload.error ? LASTFM_ERROR_HINTS[payload.error] : undefined),
        );
      }
      return payload;
    } catch (error) {
      const isLastAttempt = attempt === LASTFM_MAX_ATTEMPTS;
      if (!shouldRetryLastfm(error) || isLastAttempt) throw error;

      const delay = LASTFM_RETRY_DELAYS_MS[attempt - 1] ?? LASTFM_RETRY_DELAYS_MS.at(-1)!;
      console.warn("[Last.fm] Retrying request:", {
        method,
        attempt,
        nextAttempt: attempt + 1,
        delayMs: delay,
        httpStatus: error.httpStatus,
        lastfmCode: error.lastfmCode,
      });
      await wait(delay);
    }
  }

  throw new Error("Last.fm retry loop ended unexpectedly");
}

const lastfmRouter = router({
  stats: publicProcedure
    .input(z.object({ period: periodSchema }))
    .query(async ({ input }) => {
      try {
        const [artists, albums, tracks, info] = await Promise.all([
          lastfm("user.getTopArtists", input.period),
          lastfm("user.getTopAlbums", input.period),
          lastfm("user.getTopTracks", input.period),
          lastfm("user.getInfo"),
        ]);
        return {
          available: true as const,
          source: "lastfm" as const,
          metricLabel: "scrobbles" as const,
          period: input.period,
          playcount: Number(info.user?.playcount ?? 0),
          artists: (artists.topartists?.artist ?? []).map((artist: LastfmResponse) => ({
            name: artist.name,
            playcount: Number(artist.playcount ?? 0),
            url: artist.url,
            image: artist.image?.find((item: LastfmResponse) => item.size === "medium")?.["#text"] ?? "",
          })),
          albums: (albums.topalbums?.album ?? []).map((album: LastfmResponse) => ({
            name: album.name,
            artist: album.artist?.name ?? "",
            playcount: Number(album.playcount ?? 0),
            url: album.url,
            image: album.image?.find((item: LastfmResponse) => item.size === "medium")?.["#text"] ?? "",
          })),
          tracks: (tracks.toptracks?.track ?? []).map((track: LastfmResponse) => ({
            name: track.name,
            artist: track.artist?.name ?? "",
            playcount: Number(track.playcount ?? 0),
            url: track.url,
            image: track.image?.find((item: LastfmResponse) => item.size === "medium")?.["#text"] ?? "",
          })),
        };
      } catch (error) {
        try {
          const spotifyStats = await getSpotifyListeningStats(input.period);
          if (spotifyStats) return spotifyStats;
        } catch (spotifyError) {
          console.warn("[Spotify] Stats fallback unavailable:", spotifyError instanceof Error ? spotifyError.message : "unknown_error");
        }
        if (error instanceof LastfmRequestError) {
          console.warn("[Last.fm] Stats unavailable:", {
            method: error.method,
            httpStatus: error.httpStatus,
            lastfmCode: error.lastfmCode,
            message: error.lastfmMessage ?? error.message,
          });
          return {
            available: false as const,
            period: input.period,
            reason: error.lastfmMessage ?? "Last.fm no está disponible desde este entorno.",
            diagnostic: {
              method: error.method,
              httpStatus: error.httpStatus,
              lastfmCode: error.lastfmCode ?? null,
              hint: error.lastfmCode ? (LASTFM_ERROR_HINTS[error.lastfmCode] ?? null) : null,
            },
          };
        }

        console.warn("[Last.fm] Unexpected error:", error);
        return {
          available: false as const,
          period: input.period,
          reason: "No se pudo completar la consulta a Last.fm.",
          diagnostic: { method: "unknown", httpStatus: null, lastfmCode: null, hint: null },
        };
      }
    }),
});


async function buildSiteStatus(providerOptions: { maxAgeMs?: number } = {}) {
  const checkedAt = new Date().toISOString();
  const providers = await getProviderHealth(providerOptions);
  const authenticationProviders = providers.filter(provider => ["google", "discord", "twitch", "kick"].includes(provider.id));
  const authentication = authenticationProviders.every(provider => provider.status === "operational")
    ? "operational" as const
    : authenticationProviders.some(provider => provider.status === "unavailable")
      ? "unavailable" as const
      : "degraded" as const;
  let database = "unknown" as "operational" | "degraded" | "unknown";
  let totalVisits: number | null = null;
  try {
    totalVisits = await getSiteVisitCount();
    database = totalVisits === null ? "unknown" : "operational";
  } catch (error) {
    console.warn("[Status] Database check failed:", error);
    database = "degraded";
  }

  return {
    checkedAt,
    components: [
      { id: "application", name: "Aplicación web", status: "operational" as const, detail: "La solicitud de estado llegó al servidor." },
      { id: "database", name: "Base de datos", status: database, detail: database === "operational" ? "Consulta verificada." : "No se pudo verificar la conexión." },
      { id: "authentication", name: "Autenticación", status: authentication, detail: authentication === "operational" ? "Google, Discord y Twitch respondieron correctamente." : "Al menos un proveedor de acceso requiere atención." },
      ...providers,
    ],
    incidents: await getSiteIncidents(),
    totalVisits,
  };
}

const siteRouter = router({
  registerVisit: publicProcedure.mutation(async ({ ctx }) => {
    const alreadyCounted = !shouldCountVisit(ctx.req.headers.cookie);
    const totalVisits = alreadyCounted ? await getSiteVisitCount() : await recordSiteVisit();
    if (!alreadyCounted && totalVisits !== null) {
      ctx.res.cookie(VISIT_DEDUP_COOKIE, "1", {
        httpOnly: true,
        sameSite: "lax",
        secure: ctx.req.secure || String(ctx.req.headers["x-forwarded-proto"] ?? "").includes("https"),
        path: "/",
        maxAge: VISIT_DEDUP_WINDOW_MS,
      });
    }
    return {
      available: totalVisits !== null,
      totalVisits,
      counted: !alreadyCounted && totalVisits !== null,
    };
  }),
  status: publicProcedure.query(() => buildSiteStatus()),
  /** Actualización manual: fuerza una comprobación nueva respetando el intervalo mínimo por proveedor. */
  refreshStatus: publicProcedure.mutation(() => buildSiteStatus({ maxAgeMs: PROVIDER_HEALTH_MANUAL_MIN_AGE_MS })),
});

const spotifyRouter = router({
  playlists: publicProcedure.input(z.object({ offset: z.number().int().min(0).max(100000).default(0), limit: z.number().int().min(1).max(50).default(20) })).query(({ input }) => getSpotifyPlaylists(input)),
});

const communityRouter = router({
  comments: publicProcedure.input(z.object({ sort: z.enum(["recent", "popular", "replies"]).default("recent") }).optional()).query(({ ctx, input }) => getCommunityComments(ctx.user?.openId, input?.sort ?? "recent")),
  notifications: protectedProcedure.query(({ ctx }) => getCommunityNotifications(ctx.user.openId)),
  markNotificationRead: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => markCommunityNotificationRead(ctx.user.openId, input.id)),
  markNotificationsRead: protectedProcedure.mutation(({ ctx }) => markCommunityNotificationsRead(ctx.user.openId)),
  react: protectedProcedure.input(z.object({ commentId: z.number().int().positive(), reaction: z.enum(["😀", "😂", "😍", "🔥", "👏", "💚", "👀", "✨", "🤣", "😎", "🙏", "🎉"]) })).mutation(({ ctx, input }) => toggleCommunityReaction(input.commentId, ctx.user.openId, input.reaction)),
  vote: protectedProcedure.input(z.object({ commentId: z.number().int().positive(), value: z.union([z.literal(1), z.literal(-1)]) })).mutation(({ ctx, input }) => setCommunityVote(input.commentId, ctx.user.openId, input.value)),
  report: protectedProcedure.input(z.object({ commentId: z.number().int().positive(), reason: z.enum(["spam", "harassment", "hate", "sexual", "copyright", "other"]), details: z.string().trim().max(1000).optional() })).mutation(({ ctx, input }) => createCommunityReport({ ...input, reporterOpenId: ctx.user.openId })),
  myReports: protectedProcedure.query(({ ctx }) => getCommunityReports(ctx.user.openId)),
  profile: publicProcedure.input(z.object({ userId: z.string().trim().min(1).max(191) })).query(({ input }) => getPublicCommunityProfile(input.userId)),
  sevenTvEmotes: publicProcedure.input(z.object({ setIds: z.array(z.string().regex(/^[0-9A-Z]{20,30}$/)).max(5).default([]), bttvChannelId: z.string().trim().max(32).optional(), ffzChannel: z.string().trim().max(100).optional() }).default({ setIds: [] })).query(({ input }) => getSevenTvEmotes(input)),
  importSevenTvSet: protectedProcedure.input(z.object({ provider: z.enum(["twitch", "kick"]) })).mutation(async ({ ctx, input }) => {
    const identity = (await getAccountIdentities(ctx.user.openId)).find(item => item.provider === input.provider);
    if (!identity) throw new Error(`NO_LINKED_${input.provider.toUpperCase()}`);
    const imported = await getSevenTvSetForPlatform(input.provider, identity.providerAccountId);
    if (!imported) throw new Error("SEVENTV_SET_NOT_FOUND");
    return { provider: input.provider, ...imported };
  }),
  importChannelEmotes: protectedProcedure.input(z.object({ provider: z.enum(["twitch", "kick"]), catalog: z.enum(["bttv", "ffz"]) })).mutation(async ({ ctx, input }) => {
    const identity = (await getAccountIdentities(ctx.user.openId)).find(item => item.provider === input.provider);
    if (!identity) throw new Error(`NO_LINKED_${input.provider.toUpperCase()}`);
    if (input.catalog === "bttv" && input.provider !== "twitch") throw new Error("BTTV_REQUIRES_TWITCH");
    if (input.catalog === "bttv") return { catalog: input.catalog, sourceProvider: input.provider, bttvChannelId: identity.providerAccountId, ffzChannel: null };
    const channel = identity.providerUsername?.trim() || identity.providerAccountId;
    if (!channel) throw new Error("CHANNEL_NAME_NOT_FOUND");
    return { catalog: input.catalog, sourceProvider: input.provider, bttvChannelId: null, ffzChannel: channel };
  }),
  addComment: protectedProcedure
    .input(z.object({ body: z.string().trim().max(1000, "El comentario no puede superar 1000 caracteres."), parentId: z.number().int().positive().optional(), gif: z.object({ provider: z.enum(["giphy", "klipy"]), id: z.string().trim().min(1).max(191), title: z.string().trim().max(255), previewUrl: z.string().url().max(1000), mediaUrl: z.string().url().max(1000), attributionUrl: z.string().url().max(500) }).nullable().optional(), media: communityMediaInput }).superRefine((value, context) => { if (!value.body && !value.gif && !value.media) context.addIssue({ code: z.ZodIssueCode.custom, path: ["body"], message: "Escribe un comentario o adjunta un archivo." }); }))
    .mutation(async ({ ctx, input }) => {
      await createCommunityComment(ctx.user.openId, input.body, input.parentId, input.gif as CommunityGifInput | null | undefined, input.media as CommunityMediaInput | null | undefined);
      return { success: true } as const;
    }),
  replyComment: protectedProcedure
    .input(z.object({ parentId: z.number().int().positive(), body: z.string().trim().max(1000, "La respuesta no puede superar 1000 caracteres."), gif: z.object({ provider: z.enum(["giphy", "klipy"]), id: z.string().trim().min(1).max(191), title: z.string().trim().max(255), previewUrl: z.string().url().max(1000), mediaUrl: z.string().url().max(1000), attributionUrl: z.string().url().max(500) }).nullable().optional(), media: communityMediaInput }).superRefine((value, context) => { if (!value.body && !value.gif && !value.media) context.addIssue({ code: z.ZodIssueCode.custom, path: ["body"], message: "Escribe una respuesta o adjunta un archivo." }); }))
    .mutation(async ({ ctx, input }) => {
      await createCommunityComment(ctx.user.openId, input.body, input.parentId, input.gif as CommunityGifInput | null | undefined, input.media as CommunityMediaInput | null | undefined);
      return { success: true } as const;
    }),
  updateComment: protectedProcedure
    .input(z.object({ id: z.number().int().positive(), body: z.string().trim().max(1000, "El comentario no puede superar 1000 caracteres."), gif: z.object({ provider: z.enum(["giphy", "klipy"]), id: z.string().trim().min(1).max(191), title: z.string().trim().max(255), previewUrl: z.string().url().max(1000), mediaUrl: z.string().url().max(1000), attributionUrl: z.string().url().max(500) }).nullable().optional(), media: communityMediaInput }).superRefine((value, context) => { if (!value.body && !value.gif && !value.media) context.addIssue({ code: z.ZodIssueCode.custom, path: ["body"], message: "Escribe un comentario o adjunta un archivo." }); }))
    .mutation(async ({ ctx, input }) => {
      const updated = await updateCommunityComment(input.id, ctx.user.openId, input.body, input.gif as CommunityGifInput | null | undefined, input.media as CommunityMediaInput | null | undefined);
      if (!updated) throw new Error("COMMENT_NOT_FOUND_OR_FORBIDDEN");
      return { success: true } as const;
    }),
  deleteComment: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const deleted = await deleteCommunityComment(input.id, ctx.user.openId);
      if (!deleted) throw new Error("COMMENT_NOT_FOUND_OR_FORBIDDEN");
      return { success: true } as const;
    }),
});

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  lastfm: lastfmRouter,
  site: siteRouter,
  spotify: spotifyRouter,
  community: communityRouter,
  blogger: router({
    posts: publicProcedure.query(({ ctx }) => getBloggerPosts(ctx.req)),
  }),
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    identities: protectedProcedure.query(({ ctx }) => getAccountIdentities(ctx.user.openId)),
    connectionStatus: protectedProcedure.query(async ({ ctx }) => {
      const identities = await getAccountIdentities(ctx.user.openId);
      const linkedProviders = new Set(identities.map(identity => identity.provider));
      const auth0Provider = ctx.user.loginMethod === "auth0"
        ? getAuth0SocialProvider(ctx.req.oidc?.user ?? null)
        : null;
      const buildStatus = (provider: "x" | "spotify") => {
        const identity = identities.find(item => item.provider === provider);
        if (identity) return { connected: true, source: "linked" as const, lastSyncedAt: identity.updatedAt.toISOString() };
        if (auth0Provider === provider) return { connected: true, source: "auth0" as const, lastSyncedAt: ctx.user.lastSignedIn.toISOString() };
        return { connected: false, source: "none" as const, lastSyncedAt: null };
      };
      return { x: buildStatus("x"), spotify: buildStatus("spotify") };
    }),
    profile: protectedProcedure.query(({ ctx }) => getAccountProfile(ctx.user.openId)),
    saveProfile: protectedProcedure.input(profileSaveInput).mutation(async ({ ctx, input }) => {
      const profile = await getAccountProfile(ctx.user.openId);
      if (input.avatarSource) await assertAvatarSourceAvailable(profile, input.avatarSource);
      return updateAccountProfile(ctx.user.openId, {
        displayName: input.displayName?.trim() || null,
        nickname: input.nickname?.trim() || null,
        ...(input.avatarSource !== undefined ? { avatarSource: input.avatarSource } : {}),
        ...(input.discordAvatarDecorationEnabled !== undefined ? { discordAvatarDecorationEnabled: input.discordAvatarDecorationEnabled } : {}),
      });
    }),
    updateProfile: protectedProcedure.input(z.object({
      displayName: z.string().trim().max(100).optional(),
      nickname: z.string().trim().max(60).optional(),
    })).mutation(({ ctx, input }) => updateAccountProfile(ctx.user.openId, {
      displayName: input.displayName?.trim() || null,
      nickname: input.nickname?.trim() || null,
    })),
    uploadProfileImage: protectedProcedure.input(profileImageInput).mutation(async ({ ctx, input }) => {
      const image = decodeProfileImage(input.dataUrl);
      const uploaded = await storagePut(`accounts/${encodeURIComponent(ctx.user.openId)}/${input.kind}.${image.extension}`, image.bytes, image.contentType);
      return updateAccountProfile(ctx.user.openId, input.kind === "avatar"
        ? { avatarUrl: uploaded.url, avatarKey: uploaded.key, avatarSource: "custom" }
        : { bannerUrl: uploaded.url, bannerKey: uploaded.key });
    }),
    resetProfileImage: protectedProcedure.input(z.object({ kind: z.enum(["avatar", "banner"]) })).mutation(({ ctx, input }) => updateAccountProfile(ctx.user.openId, input.kind === "avatar"
      ? { avatarUrl: null, avatarKey: null, avatarSource: null }
      : { bannerUrl: null, bannerKey: null })),
    checkGravatar: protectedProcedure.query(async ({ ctx }) => {
      const profile = await getAccountProfile(ctx.user.openId);
      if (!profile?.email) return { available: false, avatarUrl: null };
      const avatarUrl = getGravatarUrl(profile.email);
      const available = await hasGravatar(profile.email);
      return { available, avatarUrl: available ? avatarUrl : null };
    }),
    refreshGravatarAvatar: protectedProcedure.mutation(async ({ ctx }) => {
      const profile = await getAccountProfile(ctx.user.openId);
      if (!profile?.email || !(await hasGravatar(profile.email))) throw new Error("GRAVATAR_UNAVAILABLE");
      return updateAccountProfile(ctx.user.openId, { avatarSource: "gravatar" });
    }),
    selectAvatarSource: protectedProcedure.input(avatarSourceInput).mutation(async ({ ctx, input }) => {
      const profile = await getAccountProfile(ctx.user.openId);
      await assertAvatarSourceAvailable(profile, input.source);
      return updateAccountProfile(ctx.user.openId, { avatarSource: input.source });
    }),
    unlinkIdentity: protectedProcedure.input(z.object({ provider: z.enum(["google", "discord", "twitch", "kick", "x", "spotify"]) })).mutation(async ({ ctx, input }) => {
      await unlinkAccountIdentity(ctx.user.openId, input.provider);
      return { success: true } as const;
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      await sdk.revokeSessionFromRequest(ctx.req);
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    deleteAccount: protectedProcedure.input(z.object({ confirmation: z.literal("ELIMINAR MI CUENTA") })).mutation(async ({ ctx, input: _input }) => {
      if (ctx.user.loginMethod === "manus" || ctx.user.role === "admin") throw new Error("ADMIN_ACCOUNT_PROTECTED");
      await revokeAuthSessionsForUser(ctx.user.openId);
      await deletePublicAccount(ctx.user.openId);
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;

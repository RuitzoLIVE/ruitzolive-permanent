import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { parse as parseCookieHeader } from "cookie";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { ENV } from "./_core/env";
import { z } from "zod";
import { getAccountIdentities, getBloggerSyncState, getSiteIncidents, getSiteVisitCount, listBloggerPosts, recordSiteVisit, unlinkAccountIdentity, updateBloggerSyncState } from "./db";
import { BLOGGER_FEED_URL, BLOGGER_SOURCE, syncBloggerFeed } from "./bloggerSync";
import { createHeartbeatJob } from "./_core/heartbeat";

const periodSchema = z.enum(["7day", "1month", "12month"]);

export const VISIT_DEDUP_COOKIE = "ruitzo_visit_seen";
const VISIT_DEDUP_WINDOW_MS = 30 * 60 * 1000;

export function shouldCountVisit(cookieHeader?: string) {
  return !parseCookieHeader(cookieHeader ?? "")[VISIT_DEDUP_COOKIE];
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
        const [artists, albums, info] = await Promise.all([
          lastfm("user.getTopArtists", input.period),
          lastfm("user.getTopAlbums", input.period),
          lastfm("user.getInfo"),
        ]);
        return {
          available: true as const,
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
        };
      } catch (error) {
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


const bloggerRouter = router({
  posts: publicProcedure
    .input(z.object({
      limit: z.number().int().min(1).max(100).default(50),
      offset: z.number().int().min(0).max(10000).default(0),
    }).optional())
    .query(({ input }) => listBloggerPosts(input?.limit ?? 50, input?.offset ?? 0)),
  syncNow: adminProcedure.mutation(() => syncBloggerFeed()),
  scheduleSync: adminProcedure
    .input(z.object({ cron: z.string().regex(/^\d+ \d+ \d+ \* \* \*$/, "Usa un cron UTC de seis campos, por ejemplo: 0 0 * * * *") }))
    .mutation(async ({ ctx, input }) => {
      const existing = await getBloggerSyncState(BLOGGER_SOURCE);
      if (existing?.scheduleCronTaskUid) {
        return { created: false as const, taskUid: existing.scheduleCronTaskUid };
      }

      const sessionToken = parseCookieHeader(ctx.req.headers.cookie ?? "")[COOKIE_NAME] ?? "";
      const job = await createHeartbeatJob({
        name: "blogger-sync",
        cron: input.cron,
        path: "/api/scheduled/blogger-sync",
        description: "Sincronización periódica idempotente de entradas públicas de Blogger.",
      }, sessionToken);

      await updateBloggerSyncState({
        source: BLOGGER_SOURCE,
        feedUrl: BLOGGER_FEED_URL,
        scheduleCronTaskUid: job.taskUid,
      });
      return { created: true as const, taskUid: job.taskUid, nextExecutionAt: job.nextExecutionAt ?? null };
    }),
});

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
  status: publicProcedure.query(async () => {
    const checkedAt = new Date().toISOString();
    let database = "unknown" as "operational" | "degraded" | "unknown";
    try {
      const count = await getSiteVisitCount();
      database = count === null ? "unknown" : "operational";
    } catch (error) {
      console.warn("[Status] Database check failed:", error);
      database = "degraded";
    }

    return {
      checkedAt,
      components: [
        { id: "application", name: "Aplicación web", status: "operational" as const, detail: "Respondiendo desde el servidor." },
        { id: "database", name: "Base de datos", status: database, detail: database === "operational" ? "Consulta verificada." : "No se pudo verificar la conexión." },
        { id: "storage", name: "Archivos multimedia", status: "operational" as const, detail: "Servicio de archivos configurado." },
      ],
      incidents: await getSiteIncidents(),
      totalVisits: await getSiteVisitCount(),
    };
  }),
});

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  lastfm: lastfmRouter,
  blogger: bloggerRouter,
  site: siteRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    identities: protectedProcedure.query(({ ctx }) => getAccountIdentities(ctx.user.openId)),
    unlinkIdentity: protectedProcedure.input(z.object({ provider: z.enum(["x"]) })).mutation(async ({ ctx, input }) => {
      await unlinkAccountIdentity(ctx.user.openId, input.provider);
      return { success: true } as const;
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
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

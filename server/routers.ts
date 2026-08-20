import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { ENV } from "./_core/env";
import { z } from "zod";

const periodSchema = z.enum(["7day", "1month", "12month"]);

type LastfmResponse = Record<string, any>;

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

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "RuitzoLIVE/1.0 (+https://ruitzolive.blogspot.com)",
    },
  });
  const payload = await response.json() as LastfmResponse;
  if (!response.ok || payload.error) {
    throw new Error(`Last.fm unavailable (${response.status})`);
  }
  return payload;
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
        console.warn("[Last.fm] Stats unavailable:", error instanceof Error ? error.message : error);
        return { available: false as const, period: input.period, reason: "Last.fm no está disponible desde este entorno." };
      }
    }),
});


export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  lastfm: lastfmRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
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

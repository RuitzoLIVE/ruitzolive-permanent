import { COOKIE_NAME, SESSION_MAX_AGE_MS, OAUTH_STATE_COOKIE, decodeOAuthState } from "@shared/const";
import { parse as parseCookieHeader } from "cookie";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { registerGoogleOAuthRoutes } from "./googleOAuth";
import { registerDiscordOAuthRoutes } from "./discordOAuth";
import { registerTwitchOAuthRoutes } from "./twitchOAuth";
import { registerKickOAuthRoutes } from "./kickOAuth";
import { registerSpotifyOAuthRoutes } from "../spotifyOAuth";
import { ENV } from "./env";
import { isTrustedOAuthCallbackUrl } from "./redirects";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}


export function isAuthorizedManusOwner(openId: string, config: Pick<typeof ENV, "isProduction" | "ownerOpenId"> = ENV): boolean {
  if (!config.isProduction) return true;
  return Boolean(config.ownerOpenId && openId === config.ownerOpenId);
}

function describeOAuthError(error: unknown): Record<string, unknown> {
  if (error && typeof error === "object" && "isAxiosError" in error) {
    const axiosError = error as { response?: { status?: number; data?: unknown }; code?: string; message?: string };
    return {
      code: axiosError.code,
      message: axiosError.message,
      status: axiosError.response?.status,
      response: axiosError.response?.data,
    };
  }
  return { message: error instanceof Error ? error.message : String(error) };
}

export function registerOAuthRoutes(app: Express) {
  registerGoogleOAuthRoutes(app);
  registerDiscordOAuthRoutes(app);
  registerTwitchOAuthRoutes(app);
  registerKickOAuthRoutes(app);
  registerSpotifyOAuthRoutes(app);
  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    // CSRF guard: the nonce in `state` must match the one-time cookie that
    // startLogin set in the browser that began this login. An attacker can
    // forge `state`, but cannot plant this cookie in the victim's browser.
    const { nonce } = decodeOAuthState(state);
    const expectedNonce = parseCookieHeader(req.headers.cookie ?? "")[OAUTH_STATE_COOKIE];
    if (!nonce || nonce !== expectedNonce) {
      res.status(403).json({ error: "invalid oauth state" });
      return;
    }

    const redirectUri = decodeOAuthState(state).redirectUri;
    if (!isTrustedOAuthCallbackUrl(redirectUri, "/api/oauth/callback", ENV)) {
      res.status(403).json({ error: "invalid oauth redirect" });
      return;
    }


    res.clearCookie(OAUTH_STATE_COOKIE, { path: "/", secure: true, sameSite: "none" });

    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);

      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }

      // Manus es un acceso privado de gestión: nunca debe crear una cuenta
      // pública ni permitir que otro OpenID obtenga una sesión administrativa.
      if (!isAuthorizedManusOwner(userInfo.openId)) {
        console.warn("[OAuth] Manus private access rejected", { openId: userInfo.openId });
        res.redirect(302, "/login?authError=manus_private_access");
        return;
      }

      await db.upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        // La ruta identifica el proveedor con certeza; no dependemos de que
        // el proveedor devuelva `platform` o `loginMethod` con un alias variable.
        loginMethod: "manus",
        lastSignedIn: new Date(),
      });

      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: SESSION_MAX_AGE_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: SESSION_MAX_AGE_MS });

      res.redirect(302, "/cuenta");
    } catch (error) {
      console.error("[OAuth] Callback failed", describeOAuthError(error));
      res.redirect(302, "/login?authError=manus_oauth_callback_failed");
    }
  });
}

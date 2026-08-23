import crypto from "node:crypto";
import type { Express, Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { ENV } from "./env";

const DISCORD_STATE_COOKIE = "__Host-discord_oauth_state";
const DISCORD_REDIRECT_PATH = "/api/auth/discord/callback";

type DiscordTokenResponse = { access_token?: string; token_type?: string; error?: string };
type DiscordIdentity = { id: string; username?: string; global_name?: string; email?: string; verified?: boolean };

function isSecureRequest(req: Request) {
  return req.protocol === "https" || String(req.headers["x-forwarded-proto"] ?? "").includes("https");
}

function callbackUrl(req: Request) {
  const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "");
  const protocol = String(req.headers["x-forwarded-proto"] ?? req.protocol ?? "https").split(",")[0];
  return `${protocol}://${host}${DISCORD_REDIRECT_PATH}`;
}

function fail(res: Response, status: number, message: string) {
  res.status(status).send(`Discord login: ${message}`);
}

async function exchangeCode(code: string, redirectUri: string) {
  const response = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: ENV.discordOAuthClientId,
      client_secret: ENV.discordOAuthClientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const payload = (await response.json()) as DiscordTokenResponse;
  if (!response.ok || !payload.access_token) throw new Error(payload.error ?? "Discord token exchange failed");
  return payload;
}

async function fetchIdentity(accessToken: string, tokenType = "Bearer") {
  const response = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `${tokenType} ${accessToken}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error("Discord identity request failed");
  const identity = (await response.json()) as DiscordIdentity;
  if (!identity.id) throw new Error("Discord user id missing");
  return identity;
}

export function registerDiscordOAuthRoutes(app: Express) {
  app.get("/api/auth/discord/start", (req: Request, res: Response) => {
    if (!ENV.discordOAuthClientId || !ENV.discordOAuthClientSecret) {
      fail(res, 503, "Discord OAuth no está configurado todavía");
      return;
    }

    const state = crypto.randomBytes(32).toString("hex");
    const redirectUri = callbackUrl(req);
    res.cookie(DISCORD_STATE_COOKIE, state, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureRequest(req),
      path: "/",
      maxAge: 10 * 60 * 1000,
    });

    const authorizeUrl = new URL("https://discord.com/oauth2/authorize");
    authorizeUrl.search = new URLSearchParams({
      client_id: ENV.discordOAuthClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "identify email",
      state,
    }).toString();
    res.redirect(302, authorizeUrl.toString());
  });

  app.get("/api/auth/discord/callback", async (req: Request, res: Response) => {
    const error = typeof req.query.error === "string" ? req.query.error : undefined;
    if (error) {
      res.redirect(302, `/login?authError=discord_${encodeURIComponent(error)}`);
      return;
    }

    const code = typeof req.query.code === "string" ? req.query.code : undefined;
    const state = typeof req.query.state === "string" ? req.query.state : undefined;
    const expectedState = parseCookieHeader(req.headers.cookie ?? "")[DISCORD_STATE_COOKIE];
    const clearOptions = { httpOnly: true, sameSite: "lax" as const, secure: isSecureRequest(req), path: "/" };
    res.clearCookie(DISCORD_STATE_COOKIE, clearOptions);

    if (!code || !state || !expectedState || state !== expectedState) {
      fail(res, 403, "la verificación de seguridad no fue válida");
      return;
    }

    try {
      const token = await exchangeCode(code, callbackUrl(req));
      const identity = await fetchIdentity(token.access_token!, token.token_type);
      const openId = `discord:${identity.id}`;
      await db.upsertUser({
        openId,
        name: identity.global_name ?? identity.username ?? null,
        email: identity.email ?? null,
        loginMethod: "discord",
        lastSignedIn: new Date(),
      });
      const sessionToken = await sdk.createSessionToken(openId, {
        name: identity.global_name ?? identity.username ?? identity.email ?? "Discord user",
        expiresInMs: ONE_YEAR_MS,
      });
      res.cookie(COOKIE_NAME, sessionToken, { ...getSessionCookieOptions(req), maxAge: ONE_YEAR_MS });
      res.redirect(302, "/cuenta?auth=discord");
    } catch (callbackError) {
      console.error("[Discord OAuth] Callback failed", callbackError);
      res.redirect(302, "/login?authError=discord_callback");
    }
  });
}

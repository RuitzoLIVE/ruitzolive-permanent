import crypto from "node:crypto";
import type { Express, Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";
import { COOKIE_NAME, SESSION_MAX_AGE_MS } from "@shared/const";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { ENV } from "./env";

const DISCORD_STATE_COOKIE = "__Host-discord_oauth_state";
const DISCORD_INTENT_COOKIE = "__Host-discord_oauth_intent";
const DISCORD_REDIRECT_PATH = "/api/auth/discord/callback";
const LINK_MODE = "link";

type DiscordTokenResponse = { access_token?: string; token_type?: string; error?: string };
type DiscordIdentity = {
  id: string;
  username?: string;
  global_name?: string;
  email?: string;
  avatar?: string | null;
  avatar_decoration_data?: { sku_id?: string; asset?: string } | null;
  verified?: boolean;
};

function discordAvatarUrl(identity: DiscordIdentity) {
  return identity.avatar ? `https://cdn.discordapp.com/avatars/${identity.id}/${identity.avatar}.png?size=256` : null;
}

function discordAvatarDecorationUrl(identity: DiscordIdentity) {
  const asset = identity.avatar_decoration_data?.asset;
  if (!asset || !/^[A-Za-z0-9_-]{1,128}$/.test(asset)) return null;
  return `https://cdn.discordapp.com/avatar-decoration-presets/${asset}.png?size=256&passthrough=true`;
}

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
  app.get("/api/auth/discord/start", async (req: Request, res: Response) => {
    if (!ENV.discordOAuthClientId || !ENV.discordOAuthClientSecret) {
      fail(res, 503, "Discord OAuth no está configurado todavía");
      return;
    }

    const requestedMode = (req.query as Record<string, unknown> | undefined)?.mode === LINK_MODE ? LINK_MODE : "login";
    if (requestedMode === LINK_MODE && !(await sdk.authenticateRequest(req))) {
      res.redirect(302, "/login?authError=discord_link_requires_session");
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
    res.cookie(DISCORD_INTENT_COOKIE, requestedMode, {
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
    const earlyCookies = parseCookieHeader(req.headers.cookie ?? "");
    const earlyIntent = earlyCookies[DISCORD_INTENT_COOKIE] === LINK_MODE ? LINK_MODE : "login";
    if (error) {
      const destination = earlyIntent === LINK_MODE ? `/cuenta?authError=discord_${encodeURIComponent(error)}` : `/?authError=discord_${encodeURIComponent(error)}`;
      res.redirect(302, destination);
      return;
    }

    const code = typeof req.query.code === "string" ? req.query.code : undefined;
    const state = typeof req.query.state === "string" ? req.query.state : undefined;
    const cookies = parseCookieHeader(req.headers.cookie ?? "");
    const expectedState = cookies[DISCORD_STATE_COOKIE];
    const intent = cookies[DISCORD_INTENT_COOKIE] === LINK_MODE ? LINK_MODE : "login";
    const clearOptions = { httpOnly: true, sameSite: "lax" as const, secure: isSecureRequest(req), path: "/" };
    res.clearCookie(DISCORD_STATE_COOKIE, clearOptions);
    res.clearCookie(DISCORD_INTENT_COOKIE, clearOptions);

    if (!code || !state || !expectedState || state !== expectedState) {
      fail(res, 403, "la verificación de seguridad no fue válida");
      return;
    }

    try {
      const activeUser = intent === LINK_MODE ? await sdk.authenticateRequest(req) : null;
      if (intent === LINK_MODE && !activeUser) {
        res.redirect(302, "/login?authError=discord_link_requires_session");
        return;
      }
      if (intent === LINK_MODE && activeUser?.loginMethod === "manus") {
        res.redirect(302, "/cuenta?authError=public_link_requires_social_account");
        return;
      }
      const token = await exchangeCode(code, callbackUrl(req));
      const identity = await fetchIdentity(token.access_token!, token.token_type);
      const providerAccountId = identity.id;
      if (intent === LINK_MODE) {
        const existingIdentity = await db.getIdentityByProviderAccount("discord", providerAccountId);
        if (existingIdentity && existingIdentity.userOpenId !== activeUser!.openId) {
          res.redirect(302, "/cuenta?authError=discord_already_linked");
          return;
        }
        if (!db.linkAccountIdentity) throw new Error("IDENTITY_LINK_UNAVAILABLE");
        await db.linkAccountIdentity({ userOpenId: activeUser!.openId, provider: "discord", providerAccountId, providerUsername: identity.username ?? identity.global_name ?? null, providerEmail: identity.email ?? null, providerAvatarUrl: discordAvatarUrl(identity), providerAvatarDecorationUrl: discordAvatarDecorationUrl(identity) });
        res.redirect(302, "/cuenta?linked=discord");
        return;
      }
      const providerOpenId = `discord:${identity.id}`;
      const publicCanonicalOpenId = db.getPublicCanonicalOpenId ? await db.getPublicCanonicalOpenId("discord", providerAccountId) : undefined;
      const openId = publicCanonicalOpenId ?? providerOpenId;
      await db.upsertUser({
        openId,
        name: identity.global_name ?? identity.username ?? null,
        email: identity.email ?? null,
        loginMethod: publicCanonicalOpenId ? undefined : "discord",
        lastSignedIn: new Date(),
      });
      if (db.linkAccountIdentity) {
        await db.linkAccountIdentity({ userOpenId: openId, provider: "discord", providerAccountId, providerUsername: identity.username ?? identity.global_name ?? null, providerEmail: identity.email ?? null, providerAvatarUrl: discordAvatarUrl(identity), providerAvatarDecorationUrl: discordAvatarDecorationUrl(identity) });
      }
      const sessionToken = await sdk.createSessionToken(openId, {
        name: identity.global_name ?? identity.username ?? identity.email ?? "Discord user",
        expiresInMs: SESSION_MAX_AGE_MS,
      });
      res.cookie(COOKIE_NAME, sessionToken, { ...getSessionCookieOptions(req), maxAge: SESSION_MAX_AGE_MS });
      res.redirect(302, "/cuenta");
    } catch (callbackError) {
      console.error("[Discord OAuth] Callback failed", callbackError);
      const reason = callbackError instanceof Error && callbackError.message === "IDENTITY_ALREADY_LINKED" ? "discord_already_linked" : "discord_callback";
      res.redirect(302, `/login?authError=${reason}`);
    }
  });
}

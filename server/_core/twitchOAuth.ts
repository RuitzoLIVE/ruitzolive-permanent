import type { Express, Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";
import { randomBytes } from "crypto";
import { COOKIE_NAME, SESSION_MAX_AGE_MS } from "@shared/const";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { ENV } from "./env";

const TWITCH_STATE_COOKIE = "__Host-twitch_oauth_state";
const TWITCH_INTENT_COOKIE = "__Host-twitch_oauth_intent";
const TWITCH_REDIRECT_PATH = "/api/auth/twitch/callback";
const LINK_MODE = "link";

type TwitchTokenResponse = {
  access_token?: string;
  token_type?: string;
  error?: string;
  message?: string;
};

type TwitchUserResponse = {
  data?: Array<{
    id?: string;
    login?: string;
    display_name?: string;
    profile_image_url?: string;
    email?: string;
  }>;
  message?: string;
};

function isSecureRequest(req: Request) {
  return req.protocol === "https" || String(req.headers["x-forwarded-proto"] ?? "").includes("https");
}

function callbackUrl(req: Request) {
  const forwardedHost = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "");
  const forwardedProto = String(req.headers["x-forwarded-proto"] ?? req.protocol ?? "https").split(",")[0];
  return `${forwardedProto}://${forwardedHost}${TWITCH_REDIRECT_PATH}`;
}

function fail(res: Response, status: number, message: string) {
  res.status(status).send(`Twitch login: ${message}`);
}

async function exchangeCode(code: string, redirectUri: string) {
  const response = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: ENV.twitchOAuthClientId,
      client_secret: ENV.twitchOAuthClientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const payload = (await response.json()) as TwitchTokenResponse;
  if (!response.ok || !payload.access_token) {
    throw new Error(payload.message ?? payload.error ?? "TWITCH_TOKEN_EXCHANGE_FAILED");
  }
  return payload.access_token;
}

async function getIdentity(accessToken: string) {
  const response = await fetch("https://api.twitch.tv/helix/users", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Client-Id": ENV.twitchOAuthClientId,
    },
    signal: AbortSignal.timeout(10_000),
  });
  const payload = (await response.json()) as TwitchUserResponse;
  const identity = payload.data?.[0];
  if (!response.ok || !identity?.id) {
    throw new Error(payload.message ?? "TWITCH_IDENTITY_FAILED");
  }
  return identity;
}

export function registerTwitchOAuthRoutes(app: Express) {
  app.get("/api/auth/twitch/start", async (req: Request, res: Response) => {
    if (!ENV.twitchOAuthClientId || !ENV.twitchOAuthClientSecret) {
      fail(res, 503, "Twitch OAuth no está configurado todavía");
      return;
    }

    const requestedMode = (req.query as Record<string, unknown> | undefined)?.mode === LINK_MODE ? LINK_MODE : "login";
    if (requestedMode === LINK_MODE && !(await sdk.authenticateRequest(req))) {
      res.redirect(302, "/login?authError=twitch_link_requires_session");
      return;
    }

    const activeUser = requestedMode === LINK_MODE ? await sdk.authenticateRequest(req) : null;
    if (requestedMode === LINK_MODE && activeUser?.loginMethod === "manus") {
      res.redirect(302, "/cuenta?authError=public_link_requires_social_account");
      return;
    }

    const state = randomBytes(32).toString("hex");
    const cookieOptions = {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: isSecureRequest(req),
      path: "/",
      maxAge: 10 * 60 * 1000,
    };
    res.cookie(TWITCH_STATE_COOKIE, state, cookieOptions);
    res.cookie(TWITCH_INTENT_COOKIE, requestedMode, cookieOptions);

    const authorizeUrl = new URL("https://id.twitch.tv/oauth2/authorize");
    authorizeUrl.search = new URLSearchParams({
      client_id: ENV.twitchOAuthClientId,
      redirect_uri: callbackUrl(req),
      response_type: "code",
      scope: "user:read:email",
      state,
      force_verify: "false",
    }).toString();
    res.redirect(302, authorizeUrl.toString());
  });

  app.get("/api/auth/twitch/callback", async (req: Request, res: Response) => {
    const cookies = parseCookieHeader(req.headers.cookie ?? "");
    const intent = cookies[TWITCH_INTENT_COOKIE] === LINK_MODE ? LINK_MODE : "login";
    const error = typeof req.query.error === "string" ? req.query.error : undefined;
    if (error) {
      const destination = intent === LINK_MODE
        ? `/cuenta?authError=twitch_${encodeURIComponent(error)}`
        : `/login?authError=twitch_${encodeURIComponent(error)}`;
      res.redirect(302, destination);
      return;
    }

    const code = typeof req.query.code === "string" ? req.query.code : undefined;
    const state = typeof req.query.state === "string" ? req.query.state : undefined;
    const expectedState = cookies[TWITCH_STATE_COOKIE];
    const clearOptions = { httpOnly: true, sameSite: "lax" as const, secure: isSecureRequest(req), path: "/" };
    res.clearCookie(TWITCH_STATE_COOKIE, clearOptions);
    res.clearCookie(TWITCH_INTENT_COOKIE, clearOptions);

    if (!code || !state || !expectedState || state !== expectedState) {
      fail(res, 403, "la verificación de seguridad no fue válida");
      return;
    }

    try {
      const activeUser = intent === LINK_MODE ? await sdk.authenticateRequest(req) : null;
      if (intent === LINK_MODE && !activeUser) {
        res.redirect(302, "/login?authError=twitch_link_requires_session");
        return;
      }
      if (intent === LINK_MODE && activeUser?.loginMethod === "manus") {
        res.redirect(302, "/cuenta?authError=public_link_requires_social_account");
        return;
      }

      const accessToken = await exchangeCode(code, callbackUrl(req));
      const identity = await getIdentity(accessToken);
      const providerAccountId = identity.id!;
      const providerUsername = identity.login ?? identity.display_name ?? null;
      const providerEmail = identity.email ?? null;
      const providerAvatarUrl = identity.profile_image_url ?? null;

      if (intent === LINK_MODE) {
        const existingIdentity = await db.getIdentityByProviderAccount("twitch", providerAccountId);
        if (existingIdentity && existingIdentity.userOpenId !== activeUser!.openId) {
          res.redirect(302, "/cuenta?authError=twitch_already_linked");
          return;
        }
        if (!db.linkAccountIdentity) throw new Error("IDENTITY_LINK_UNAVAILABLE");
        await db.linkAccountIdentity({
          userOpenId: activeUser!.openId,
          provider: "twitch",
          providerAccountId,
          providerUsername,
          providerEmail,
          providerAvatarUrl,
        });
        res.redirect(302, "/cuenta?linked=twitch");
        return;
      }

      const publicCanonicalOpenId = db.getPublicCanonicalOpenId
        ? await db.getPublicCanonicalOpenId("twitch", providerAccountId)
        : undefined;
      const openId = publicCanonicalOpenId ?? `twitch:${providerAccountId}`;
      await db.upsertUser({
        openId,
        name: identity.display_name ?? identity.login ?? null,
        email: providerEmail,
        loginMethod: publicCanonicalOpenId ? undefined : "twitch",
        lastSignedIn: new Date(),
      });
      if (db.linkAccountIdentity) {
        await db.linkAccountIdentity({
          userOpenId: openId,
          provider: "twitch",
          providerAccountId,
          providerUsername,
          providerEmail,
          providerAvatarUrl,
        });
      }
      const sessionToken = await sdk.createSessionToken(openId, {
        name: identity.display_name ?? identity.login ?? "Twitch user",
        expiresInMs: SESSION_MAX_AGE_MS,
      });
      res.cookie(COOKIE_NAME, sessionToken, {
        ...getSessionCookieOptions(req),
        maxAge: SESSION_MAX_AGE_MS,
      });
      res.redirect(302, "/cuenta");
    } catch (callbackError) {
      console.error("[Twitch OAuth] Callback failed", callbackError);
      const reason = callbackError instanceof Error && callbackError.message === "IDENTITY_ALREADY_LINKED"
        ? "twitch_already_linked"
        : "twitch_callback";
      const destination = intent === LINK_MODE ? "/cuenta" : "/login";
      res.redirect(302, `${destination}?authError=${reason}`);
    }
  });
}

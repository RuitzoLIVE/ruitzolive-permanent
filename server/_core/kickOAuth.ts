import type { Express, Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";
import { createHash, randomBytes } from "crypto";
import { COOKIE_NAME, SESSION_MAX_AGE_MS } from "@shared/const";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { ENV } from "./env";

const KICK_STATE_COOKIE = "__Host-kick_oauth_state";
const KICK_VERIFIER_COOKIE = "__Host-kick_oauth_verifier";
const KICK_INTENT_COOKIE = "__Host-kick_oauth_intent";
const KICK_REDIRECT_PATH = "/api/auth/kick/callback";
const LINK_MODE = "link";

type KickTokenResponse = { access_token?: string; error?: string; error_description?: string };
type KickUser = { user_id?: number | string; name?: string; username?: string; email?: string; profile_picture?: string };
type KickUsersResponse = { data?: KickUser[]; message?: string };

function isSecureRequest(req: Request) {
  return req.protocol === "https" || String(req.headers["x-forwarded-proto"] ?? "").includes("https");
}

function callbackUrl(req: Request) {
  const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "");
  const proto = String(req.headers["x-forwarded-proto"] ?? req.protocol ?? "https").split(",")[0];
  return `${proto}://${host}${KICK_REDIRECT_PATH}`;
}

function fail(res: Response, status: number, message: string) {
  res.status(status).send(`Kick login: ${message}`);
}

function createPkceVerifier() {
  return randomBytes(48).toString("base64url");
}

function createPkceChallenge(verifier: string) {
  return createHash("sha256").update(verifier).digest("base64url");
}

function cookieOptions(req: Request) {
  return { httpOnly: true, sameSite: "lax" as const, secure: isSecureRequest(req), path: "/", maxAge: 10 * 60 * 1000 };
}

async function exchangeCode(code: string, redirectUri: string, verifier: string) {
  const response = await fetch("https://id.kick.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: ENV.kickOAuthClientId,
      client_secret: ENV.kickOAuthClientSecret,
      redirect_uri: redirectUri,
      code,
      code_verifier: verifier,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const payload = await response.json() as KickTokenResponse;
  if (!response.ok || !payload.access_token) throw new Error(payload.error_description ?? payload.error ?? "KICK_TOKEN_EXCHANGE_FAILED");
  return payload.access_token;
}

async function getIdentity(accessToken: string) {
  const response = await fetch("https://api.kick.com/public/v1/users", {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  const payload = await response.json() as KickUsersResponse;
  const identity = payload.data?.[0];
  if (!response.ok || !identity?.user_id) throw new Error(payload.message ?? "KICK_IDENTITY_FAILED");
  return identity;
}

export function registerKickOAuthRoutes(app: Express) {
  app.get("/api/auth/kick/start", async (req: Request, res: Response) => {
    if (!ENV.kickOAuthClientId || !ENV.kickOAuthClientSecret) {
      fail(res, 503, "Kick OAuth no está configurado todavía");
      return;
    }
    const requestedMode = (req.query as Record<string, unknown> | undefined)?.mode === LINK_MODE ? LINK_MODE : "login";
    const activeUser = requestedMode === LINK_MODE ? await sdk.authenticateRequest(req) : null;
    if (requestedMode === LINK_MODE && !activeUser) {
      res.redirect(302, "/login?authError=kick_link_requires_session");
      return;
    }
    if (requestedMode === LINK_MODE && activeUser?.loginMethod === "manus") {
      res.redirect(302, "/cuenta?authError=public_link_requires_social_account");
      return;
    }

    const state = randomBytes(32).toString("hex");
    const verifier = createPkceVerifier();
    const options = cookieOptions(req);
    res.cookie(KICK_STATE_COOKIE, state, options);
    res.cookie(KICK_VERIFIER_COOKIE, verifier, options);
    res.cookie(KICK_INTENT_COOKIE, requestedMode, options);
    const authorizeUrl = new URL("https://id.kick.com/oauth/authorize");
    authorizeUrl.search = new URLSearchParams({
      client_id: ENV.kickOAuthClientId,
      redirect_uri: callbackUrl(req),
      response_type: "code",
      scope: "user:read",
      state,
      code_challenge: createPkceChallenge(verifier),
      code_challenge_method: "S256",
    }).toString();
    res.redirect(302, authorizeUrl.toString());
  });

  app.get("/api/auth/kick/callback", async (req: Request, res: Response) => {
    const cookies = parseCookieHeader(req.headers.cookie ?? "");
    const intent = cookies[KICK_INTENT_COOKIE] === LINK_MODE ? LINK_MODE : "login";
    const clearOptions = { httpOnly: true, sameSite: "lax" as const, secure: isSecureRequest(req), path: "/" };
    res.clearCookie(KICK_STATE_COOKIE, clearOptions);
    res.clearCookie(KICK_VERIFIER_COOKIE, clearOptions);
    res.clearCookie(KICK_INTENT_COOKIE, clearOptions);
    const error = typeof req.query.error === "string" ? req.query.error : undefined;
    if (error) {
      const destination = intent === LINK_MODE ? "/cuenta" : "/login";
      res.redirect(302, `${destination}?authError=kick_${encodeURIComponent(error)}`);
      return;
    }
    const code = typeof req.query.code === "string" ? req.query.code : undefined;
    const state = typeof req.query.state === "string" ? req.query.state : undefined;
    if (!code || !state || !cookies[KICK_STATE_COOKIE] || state !== cookies[KICK_STATE_COOKIE] || !cookies[KICK_VERIFIER_COOKIE]) {
      fail(res, 403, "la verificación de seguridad no fue válida");
      return;
    }

    try {
      const activeUser = intent === LINK_MODE ? await sdk.authenticateRequest(req) : null;
      if (intent === LINK_MODE && !activeUser) {
        res.redirect(302, "/login?authError=kick_link_requires_session");
        return;
      }
      if (intent === LINK_MODE && activeUser?.loginMethod === "manus") {
        res.redirect(302, "/cuenta?authError=public_link_requires_social_account");
        return;
      }
      const identity = await getIdentity(await exchangeCode(code, callbackUrl(req), cookies[KICK_VERIFIER_COOKIE]));
      const providerAccountId = String(identity.user_id);
      const providerUsername = identity.username ?? identity.name ?? null;
      const providerEmail = identity.email ?? null;
      const providerAvatarUrl = identity.profile_picture ?? null;

      if (intent === LINK_MODE) {
        const existingIdentity = await db.getIdentityByProviderAccount("kick", providerAccountId);
        if (existingIdentity && existingIdentity.userOpenId !== activeUser!.openId) {
          res.redirect(302, "/cuenta?authError=kick_already_linked");
          return;
        }
        await db.linkAccountIdentity({ userOpenId: activeUser!.openId, provider: "kick", providerAccountId, providerUsername, providerEmail, providerAvatarUrl });
        res.redirect(302, "/cuenta?linked=kick");
        return;
      }

      const canonicalOpenId = await db.getPublicCanonicalOpenId("kick", providerAccountId);
      const openId = canonicalOpenId ?? `kick:${providerAccountId}`;
      await db.upsertUser({ openId, name: identity.name ?? identity.username ?? null, email: providerEmail, loginMethod: canonicalOpenId ? undefined : "kick", lastSignedIn: new Date() });
      await db.linkAccountIdentity({ userOpenId: openId, provider: "kick", providerAccountId, providerUsername, providerEmail, providerAvatarUrl });
      const sessionToken = await sdk.createSessionToken(openId, { name: identity.name ?? identity.username ?? "Kick user", expiresInMs: SESSION_MAX_AGE_MS });
      res.cookie(COOKIE_NAME, sessionToken, { ...getSessionCookieOptions(req), maxAge: SESSION_MAX_AGE_MS });
      res.redirect(302, "/cuenta");
    } catch (callbackError) {
      console.error("[Kick OAuth] Callback failed", callbackError);
      const reason = callbackError instanceof Error && callbackError.message === "IDENTITY_ALREADY_LINKED" ? "kick_already_linked" : "kick_callback";
      res.redirect(302, `${intent === LINK_MODE ? "/cuenta" : "/login"}?authError=${reason}`);
    }
  });
}

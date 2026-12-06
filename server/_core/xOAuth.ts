import crypto from "node:crypto";
import type { Express, Request, Response as ExpressResponse } from "express";
import { parse as parseCookieHeader } from "cookie";
import { COOKIE_NAME, SESSION_MAX_AGE_MS } from "@shared/const";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { ENV } from "./env";
import { isTrustedOAuthCallbackUrl, oauthCallbackUrl } from "./redirects";

const X_STATE_COOKIE = "__Host-x_oauth_state";
const X_VERIFIER_COOKIE = "__Host-x_oauth_verifier";
const X_INTENT_COOKIE = "__Host-x_oauth_intent";
const X_REDIRECT_COOKIE = "__Host-x_oauth_redirect";
const X_REDIRECT_PATH = "/api/auth/x/callback";
const LINK_MODE = "link";

type XTokenResponse = {
  access_token?: string;
  token_type?: string;
  error?: string;
  error_description?: string;
};
type XIdentityResponse = {
  data?: {
    id: string;
    name?: string;
    username?: string;
    profile_image_url?: string;
    confirmed_email?: string;
  };
  errors?: unknown[];
};
type XIntent = "login" | "link";

type XFailureCode = "token_exchange" | "identity" | "persistence" | "callback" | "already_linked";

function firstForwardedValue(value: string | string[] | undefined) {
  return String(value ?? "").split(",")[0].trim();
}

function isSecureRequest(req: Request) {
  return req.protocol === "https" || firstForwardedValue(req.headers["x-forwarded-proto"]) === "https";
}

function callbackUrl(req: Request) {
  return oauthCallbackUrl(req, X_REDIRECT_PATH, ENV);
}

function redirectError(res: ExpressResponse, error: string) {
  res.redirect(302, `/login?authError=x_${encodeURIComponent(error)}`);
}

function redirectLinkError(res: ExpressResponse, error: string) {
  res.redirect(302, `/cuenta?authError=x_${encodeURIComponent(error)}`);
}

function fail(res: ExpressResponse, status: number, message: string) {
  res.status(status).send(`X login: ${message}`);
}

function preventOAuthCaching(res: ExpressResponse) {
  if (typeof res.set === "function") {
    res.set("Cache-Control", "no-store, no-cache, must-revalidate");
    res.set("Vary", "Cookie");
  }
}

async function getActiveUser(req: Request) {
  let sessionUser;
  try {
    sessionUser = await sdk.authenticateRequest(req);
  } catch {
    return null;
  }
  if (!sessionUser) return null;
  const storedUser = db.getUserByOpenId ? await db.getUserByOpenId(sessionUser.openId) : undefined;
  return storedUser ?? sessionUser;
}

function isPrivateManusUser(user: { loginMethod?: string | null } | null | undefined) {
  return user?.loginMethod === "manus";
}

function createPkce() {
  const verifier = crypto.randomBytes(48).toString("base64url");
  return {
    verifier,
    challenge: crypto.createHash("sha256").update(verifier).digest("base64url"),
  };
}

function readTokenPayload(response: Response) {
  return response
    .json()
    .catch(() => ({})) as Promise<XTokenResponse>;
}

async function requestToken(body: URLSearchParams, useBasicAuth: boolean) {
  const headers: Record<string, string> = { "Content-Type": "application/x-www-form-urlencoded" };
  if (useBasicAuth) {
    const basic = Buffer.from(`${ENV.xOAuthClientId}:${ENV.xOAuthClientSecret}`).toString("base64");
    headers.Authorization = `Basic ${basic}`;
  }
  const response = await fetch("https://api.x.com/2/oauth2/token", {
    method: "POST",
    headers,
    body,
    signal: AbortSignal.timeout(10_000),
  });
  return { response, payload: await readTokenPayload(response) };
}

async function exchangeCode(code: string, redirectUri: string, verifier: string) {
  const baseBody = {
    code,
    grant_type: "authorization_code",
    redirect_uri: redirectUri,
    code_verifier: verifier,
  };

  if (ENV.xOAuthClientSecret) {
    const confidential = await requestToken(new URLSearchParams(baseBody), true);
    if (confidential.response.ok && confidential.payload.access_token) return confidential.payload;

    const shouldTryPublicClient = confidential.payload.error === "invalid_client" || confidential.response.status === 401;
    if (!shouldTryPublicClient) {
      throw new Error("x_token_exchange");
    }
  }

  const publicClient = await requestToken(
    new URLSearchParams({ ...baseBody, client_id: ENV.xOAuthClientId }),
    false,
  );
  if (publicClient.response.ok && publicClient.payload.access_token) return publicClient.payload;
  throw new Error("x_token_exchange");
}

async function fetchIdentity(accessToken: string, tokenType = "Bearer") {
  const response = await fetch(
    "https://api.x.com/2/users/me?user.fields=profile_image_url",
    {
      headers: { Authorization: `${tokenType} ${accessToken}` },
      signal: AbortSignal.timeout(10_000),
    },
  );
  const payload = (await response.json().catch(() => ({}))) as XIdentityResponse;
  if (!response.ok || !payload.data?.id) throw new Error("x_identity");
  return payload.data;
}

function callbackFailure(error: unknown): XFailureCode {
  if (error instanceof Error) {
    if (error.message === "x_token_exchange") return "token_exchange";
    if (error.message === "x_identity") return "identity";
    if (error.message === "IDENTITY_ALREADY_LINKED") return "already_linked";
    if (error.message === "x_callback_host_missing") return "callback";
  }
  return "persistence";
}

function redirectCallbackFailure(res: ExpressResponse, intent: XIntent, error: unknown) {
  const stage = callbackFailure(error);
  if (intent === LINK_MODE) redirectLinkError(res, stage === "already_linked" ? stage : `callback_${stage}`);
  else redirectError(res, stage === "already_linked" ? stage : `callback_${stage}`);
}

export function registerXOAuthRoutes(app: Express) {
  app.get("/api/auth/x/start", async (req: Request, res: ExpressResponse) => {
    preventOAuthCaching(res);
    if (!ENV.xOAuthClientId) {
      fail(res, 503, "X OAuth no está configurado todavía");
      return;
    }

    const requestedMode: XIntent = (req.query as Record<string, unknown> | undefined)?.mode === LINK_MODE ? LINK_MODE : "login";
    if (requestedMode === LINK_MODE) {
      const activeUser = await getActiveUser(req);
      if (!activeUser) {
        redirectError(res, "link_requires_session");
        return;
      }
      if (isPrivateManusUser(activeUser)) {
        redirectLinkError(res, "link_requires_public_session");
        return;
      }
    }

    const state = crypto.randomBytes(32).toString("hex");
    const { verifier, challenge } = createPkce();
    const redirectUri = callbackUrl(req);
    const secure = isSecureRequest(req);
    const cookieOptions = {
      httpOnly: true,
      sameSite: "lax" as const,
      secure,
      path: "/",
      maxAge: 10 * 60 * 1000,
    };

    res.cookie(X_STATE_COOKIE, state, cookieOptions);
    res.cookie(X_VERIFIER_COOKIE, verifier, cookieOptions);
    res.cookie(X_INTENT_COOKIE, requestedMode, cookieOptions);
    res.cookie(X_REDIRECT_COOKIE, redirectUri, cookieOptions);

    const authorizeUrl = new URL("https://x.com/i/oauth2/authorize");
    authorizeUrl.search = new URLSearchParams({
      response_type: "code",
      client_id: ENV.xOAuthClientId,
      redirect_uri: redirectUri,
      scope: "users.read tweet.read",
      state,
      code_challenge: challenge,
      code_challenge_method: "S256",
    }).toString();
    res.redirect(302, authorizeUrl.toString());
  });

  app.get("/api/auth/x/callback", async (req: Request, res: ExpressResponse) => {
    preventOAuthCaching(res);
    const earlyCookies = parseCookieHeader(req.headers.cookie ?? "");
    const earlyIntent: XIntent = earlyCookies[X_INTENT_COOKIE] === LINK_MODE ? LINK_MODE : "login";
    const error = typeof req.query.error === "string" ? req.query.error : undefined;
    if (error) {
      if (earlyIntent === LINK_MODE) redirectLinkError(res, error);
      else redirectError(res, error);
      return;
    }

    const code = typeof req.query.code === "string" ? req.query.code : undefined;
    const state = typeof req.query.state === "string" ? req.query.state : undefined;
    const cookies = parseCookieHeader(req.headers.cookie ?? "");
    const expectedState = cookies[X_STATE_COOKIE];
    const verifier = cookies[X_VERIFIER_COOKIE];
    const storedRedirectUri = cookies[X_REDIRECT_COOKIE];
    const intent: XIntent = cookies[X_INTENT_COOKIE] === LINK_MODE ? LINK_MODE : "login";
    const clearOptions = {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: isSecureRequest(req),
      path: "/",
    };
    res.clearCookie(X_STATE_COOKIE, clearOptions);
    res.clearCookie(X_VERIFIER_COOKIE, clearOptions);
    res.clearCookie(X_INTENT_COOKIE, clearOptions);
    res.clearCookie(X_REDIRECT_COOKIE, clearOptions);

    if (!code || !state || !expectedState || state !== expectedState || !verifier) {
      fail(res, 403, "la verificación de seguridad no fue válida");
      return;
    }

    try {
      if (storedRedirectUri && !isTrustedOAuthCallbackUrl(storedRedirectUri, X_REDIRECT_PATH, ENV)) {
        redirectCallbackFailure(res, intent, new Error("x_callback_host_missing"));
        return;
      }
      const redirectUri = storedRedirectUri || callbackUrl(req);
      const activeUser = intent === LINK_MODE ? await getActiveUser(req) : null;
      if (intent === LINK_MODE && !activeUser) {
        redirectLinkError(res, "link_requires_session");
        return;
      }
      if (intent === LINK_MODE && isPrivateManusUser(activeUser)) {
        redirectLinkError(res, "link_requires_public_session");
        return;
      }

      const token = await exchangeCode(code, redirectUri, verifier);
      const identity = await fetchIdentity(token.access_token!, token.token_type);
      const providerAccountId = identity.id;
      const existingIdentity = db.getIdentityByProviderAccount
        ? await db.getIdentityByProviderAccount("x", providerAccountId)
        : undefined;
      let canonicalOpenId: string;

      if (intent === LINK_MODE) {
        if (existingIdentity && existingIdentity.userOpenId !== activeUser!.openId) {
          redirectLinkError(res, "already_linked");
          return;
        }
        canonicalOpenId = activeUser!.openId;
        if (!db.linkAccountIdentity) throw new Error("persistence");
        await db.linkAccountIdentity({
          userOpenId: canonicalOpenId,
          provider: "x",
          providerAccountId,
          providerUsername: identity.username ?? null,
          providerEmail: identity.confirmed_email ?? null,
        });
        res.redirect(302, "/cuenta?linked=x");
        return;
      }

      canonicalOpenId = await db.getPublicCanonicalOpenId("x", providerAccountId) ?? `x:${providerAccountId}`;
      const isNewPublicProfile = canonicalOpenId === `x:${providerAccountId}`;
      await db.upsertUser({
        openId: canonicalOpenId,
        name: identity.name ?? identity.username ?? null,
        email: identity.confirmed_email ?? null,
        loginMethod: isNewPublicProfile ? "x" : undefined,
        lastSignedIn: new Date(),
      });
      if (db.linkAccountIdentity) {
        await db.linkAccountIdentity({
          userOpenId: canonicalOpenId,
          provider: "x",
          providerAccountId,
          providerUsername: identity.username ?? null,
          providerEmail: identity.confirmed_email ?? null,
        });
      }
      const sessionToken = await sdk.createSessionToken(canonicalOpenId, {
        name: identity.name ?? identity.username ?? "X user",
        expiresInMs: SESSION_MAX_AGE_MS,
      });
      res.cookie(COOKIE_NAME, sessionToken, { ...getSessionCookieOptions(req), maxAge: SESSION_MAX_AGE_MS });
      res.redirect(302, "/cuenta");
    } catch (callbackError) {
      console.error("[X OAuth] callback failure", {
        stage: callbackFailure(callbackError),
        message: callbackError instanceof Error ? callbackError.message : "unknown",
      });
      redirectCallbackFailure(res, intent, callbackError);
    }
  });
}

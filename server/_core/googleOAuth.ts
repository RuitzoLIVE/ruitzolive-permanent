import crypto from "node:crypto";
import type { Express, Request, Response } from "express";
import { jwtVerify, createRemoteJWKSet } from "jose";
import { parse as parseCookieHeader } from "cookie";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { ENV } from "./env";

const GOOGLE_STATE_COOKIE = "__Host-google_oauth_state";
const GOOGLE_NONCE_COOKIE = "__Host-google_oauth_nonce";
const GOOGLE_REDIRECT_PATH = "/api/auth/google/callback";
const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];
const googleJwks = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);

type GoogleTokenResponse = {
  access_token?: string;
  id_token?: string;
  token_type?: string;
  error?: string;
};

type GoogleIdentity = {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
};

function isSecureRequest(req: Request) {
  return req.protocol === "https" || String(req.headers["x-forwarded-proto"] ?? "").includes("https");
}

function callbackUrl(req: Request) {
  const forwardedHost = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "");
  const forwardedProto = String(req.headers["x-forwarded-proto"] ?? req.protocol ?? "https").split(",")[0];
  return `${forwardedProto}://${forwardedHost}${GOOGLE_REDIRECT_PATH}`;
}

function fail(res: Response, status: number, message: string) {
  res.status(status).send(`Google login: ${message}`);
}

async function exchangeCode(code: string, redirectUri: string) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: ENV.googleOAuthClientId,
      client_secret: ENV.googleOAuthClientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const payload = (await response.json()) as GoogleTokenResponse;
  if (!response.ok || !payload.access_token || !payload.id_token) {
    throw new Error(payload.error ?? "Google token exchange failed");
  }
  return payload;
}

export function assertGoogleNonce(payload: { nonce?: unknown }, expectedNonce: string) {
  if (typeof payload.nonce !== "string" || payload.nonce !== expectedNonce) {
    throw new Error("Google nonce mismatch");
  }
}

async function verifyIdentity(idToken: string, expectedNonce: string): Promise<GoogleIdentity> {
  const { payload } = await jwtVerify(idToken, googleJwks, {
    issuer: GOOGLE_ISSUERS,
    audience: ENV.googleOAuthClientId,
  });
  if (typeof payload.sub !== "string" || !payload.sub) throw new Error("Google subject missing");
  assertGoogleNonce(payload as { nonce?: unknown }, expectedNonce);
  return {
    sub: payload.sub,
    email: typeof payload.email === "string" ? payload.email : undefined,
    email_verified: payload.email_verified === true,
    name: typeof payload.name === "string" ? payload.name : undefined,
    picture: typeof payload.picture === "string" ? payload.picture : undefined,
  };
}

export function registerGoogleOAuthRoutes(app: Express) {
  app.get("/api/auth/google/start", (req: Request, res: Response) => {
    if (!ENV.googleOAuthClientId || !ENV.googleOAuthClientSecret) {
      fail(res, 503, "Google OAuth no está configurado todavía");
      return;
    }

    const state = crypto.randomBytes(32).toString("hex");
    const nonce = crypto.randomBytes(32).toString("hex");
    const redirectUri = callbackUrl(req);
    const secure = isSecureRequest(req);
    const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure, path: "/", maxAge: 10 * 60 * 1000 };
    res.cookie(GOOGLE_STATE_COOKIE, state, cookieOptions);
    res.cookie(GOOGLE_NONCE_COOKIE, nonce, cookieOptions);

    const authorizeUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorizeUrl.search = new URLSearchParams({
      client_id: ENV.googleOAuthClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      nonce,
      access_type: "online",
      prompt: "select_account",
    }).toString();
    res.redirect(302, authorizeUrl.toString());
  });

  app.get("/api/auth/google/callback", async (req: Request, res: Response) => {
    const error = typeof req.query.error === "string" ? req.query.error : undefined;
    if (error) {
      res.redirect(302, `/login?authError=google_${encodeURIComponent(error)}`);
      return;
    }

    const code = typeof req.query.code === "string" ? req.query.code : undefined;
    const state = typeof req.query.state === "string" ? req.query.state : undefined;
    const cookies = parseCookieHeader(req.headers.cookie ?? "");
    const expectedState = cookies[GOOGLE_STATE_COOKIE];
    const expectedNonce = cookies[GOOGLE_NONCE_COOKIE];
    const clearOptions = { httpOnly: true, sameSite: "lax" as const, secure: isSecureRequest(req), path: "/" };
    res.clearCookie(GOOGLE_STATE_COOKIE, clearOptions);
    res.clearCookie(GOOGLE_NONCE_COOKIE, clearOptions);

    if (!code || !state || !expectedState || state !== expectedState || !expectedNonce) {
      fail(res, 403, "la verificación de seguridad no fue válida");
      return;
    }

    try {
      const redirectUri = callbackUrl(req);
      const tokenResponse = await exchangeCode(code, redirectUri);
      const identity = await verifyIdentity(tokenResponse.id_token!, expectedNonce);
      const openId = `google:${identity.sub}`;

      await db.upsertUser({
        openId,
        name: identity.name ?? null,
        email: identity.email ?? null,
        loginMethod: "google",
        lastSignedIn: new Date(),
      });

      const sessionToken = await sdk.createSessionToken(openId, {
        name: identity.name ?? identity.email ?? "Google user",
        expiresInMs: ONE_YEAR_MS,
      });
      res.cookie(COOKIE_NAME, sessionToken, {
        ...getSessionCookieOptions(req),
        maxAge: ONE_YEAR_MS,
      });
      res.redirect(302, "/cuenta?auth=google");
    } catch (callbackError) {
      console.error("[Google OAuth] Callback failed", callbackError);
      res.redirect(302, "/login?authError=google_callback");
    }
  });
}

import crypto from "node:crypto";
import type { Express, Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { ENV } from "./env";

const X_STATE_COOKIE = "__Host-x_oauth_state";
const X_VERIFIER_COOKIE = "__Host-x_oauth_verifier";
const X_INTENT_COOKIE = "__Host-x_oauth_intent";
const X_REDIRECT_PATH = "/api/auth/x/callback";
const LINK_MODE = "link";

type XTokenResponse = { access_token?: string; token_type?: string; error?: string; error_description?: string };
type XIdentityResponse = { data?: { id: string; name?: string; username?: string; profile_image_url?: string; confirmed_email?: string }; errors?: unknown[] };

type XIntent = "login" | "link";
function isSecureRequest(req: Request) { return req.protocol === "https" || String(req.headers["x-forwarded-proto"] ?? "").includes("https"); }
function callbackUrl(req: Request) {
  const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "");
  const protocol = String(req.headers["x-forwarded-proto"] ?? req.protocol ?? "https").split(",")[0];
  return `${protocol}://${host}${X_REDIRECT_PATH}`;
}
function redirectError(res: Response, error: string) { res.redirect(302, `/login?authError=x_${encodeURIComponent(error)}`); }
function redirectLinkError(res: Response, error: string) { res.redirect(302, `/cuenta?authError=x_${encodeURIComponent(error)}`); }
function fail(res: Response, status: number, message: string) { res.status(status).send(`X login: ${message}`); }
async function getActiveUser(req: Request) {
  const sessionUser = await sdk.authenticateRequest(req);
  if (!sessionUser) return null;
  const storedUser = db.getUserByOpenId ? await db.getUserByOpenId(sessionUser.openId) : undefined;
  return storedUser ?? sessionUser;
}
function isPrivateManusUser(user: { loginMethod?: string | null } | null | undefined) {
  return user?.loginMethod === "manus";
}
function createPkce() { const verifier = crypto.randomBytes(48).toString("base64url"); return { verifier, challenge: crypto.createHash("sha256").update(verifier).digest("base64url") }; }
async function exchangeCode(code: string, redirectUri: string, verifier: string) {
  const basic = Buffer.from(`${ENV.xOAuthClientId}:${ENV.xOAuthClientSecret}`).toString("base64");
  const response = await fetch("https://api.x.com/2/oauth2/token", { method: "POST", headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, grant_type: "authorization_code", redirect_uri: redirectUri, code_verifier: verifier }), signal: AbortSignal.timeout(10_000) });
  const payload = await response.json() as XTokenResponse;
  if (!response.ok || !payload.access_token) throw new Error(payload.error_description ?? payload.error ?? "X token exchange failed");
  return payload;
}
async function fetchIdentity(accessToken: string, tokenType = "Bearer") {
  const response = await fetch("https://api.x.com/2/users/me?user.fields=confirmed_email,profile_image_url", { headers: { Authorization: `${tokenType} ${accessToken}` }, signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error("X identity request failed");
  const payload = await response.json() as XIdentityResponse;
  if (!payload.data?.id) throw new Error("X user id missing");
  return payload.data;
}

export function registerXOAuthRoutes(app: Express) {
  app.get("/api/auth/x/start", async (req: Request, res: Response) => {
    if (!ENV.xOAuthClientId || !ENV.xOAuthClientSecret) { fail(res, 503, "X OAuth no está configurado todavía"); return; }
    const requestedMode: XIntent = (req.query as Record<string, unknown> | undefined)?.mode === LINK_MODE ? LINK_MODE : "login";
    if (requestedMode === LINK_MODE) {
      const activeUser = await getActiveUser(req);
      if (!activeUser) { redirectError(res, "link_requires_session"); return; }
      if (isPrivateManusUser(activeUser)) { redirectLinkError(res, "link_requires_public_session"); return; }
    }
    const state = crypto.randomBytes(32).toString("hex");
    const { verifier, challenge } = createPkce();
    const redirectUri = callbackUrl(req);
    const secure = isSecureRequest(req);
    const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure, path: "/", maxAge: 10 * 60 * 1000 };
    res.cookie(X_STATE_COOKIE, state, cookieOptions);
    res.cookie(X_VERIFIER_COOKIE, verifier, cookieOptions);
    res.cookie(X_INTENT_COOKIE, requestedMode, cookieOptions);
    const authorizeUrl = new URL("https://twitter.com/i/oauth2/authorize");
    authorizeUrl.search = new URLSearchParams({ response_type: "code", client_id: ENV.xOAuthClientId, redirect_uri: redirectUri, scope: "users.read users.email", state, code_challenge: challenge, code_challenge_method: "S256" }).toString();
    res.redirect(302, authorizeUrl.toString());
  });

  app.get("/api/auth/x/callback", async (req: Request, res: Response) => {
    const error = typeof req.query.error === "string" ? req.query.error : undefined;
    const earlyCookies = parseCookieHeader(req.headers.cookie ?? "");
    const earlyIntent: XIntent = earlyCookies[X_INTENT_COOKIE] === LINK_MODE ? LINK_MODE : "login";
    if (error) {
      if (earlyIntent === LINK_MODE) res.redirect(302, `/cuenta?authError=x_${encodeURIComponent(error)}`);
      else redirectError(res, error);
      return;
    }
    const code = typeof req.query.code === "string" ? req.query.code : undefined;
    const state = typeof req.query.state === "string" ? req.query.state : undefined;
    const cookies = parseCookieHeader(req.headers.cookie ?? "");
    const expectedState = cookies[X_STATE_COOKIE];
    const verifier = cookies[X_VERIFIER_COOKIE];
    const intent: XIntent = cookies[X_INTENT_COOKIE] === LINK_MODE ? LINK_MODE : "login";
    const clearOptions = { httpOnly: true, sameSite: "lax" as const, secure: isSecureRequest(req), path: "/" };
    res.clearCookie(X_STATE_COOKIE, clearOptions); res.clearCookie(X_VERIFIER_COOKIE, clearOptions); res.clearCookie(X_INTENT_COOKIE, clearOptions);
    if (!code || !state || !expectedState || state !== expectedState || !verifier) { fail(res, 403, "la verificación de seguridad no fue válida"); return; }
    try {
      const activeUser = intent === LINK_MODE ? await getActiveUser(req) : null;
      if (intent === LINK_MODE && !activeUser) { redirectLinkError(res, "link_requires_session"); return; }
      if (intent === LINK_MODE && isPrivateManusUser(activeUser)) { redirectLinkError(res, "link_requires_public_session"); return; }
      const token = await exchangeCode(code, callbackUrl(req), verifier);
      const identity = await fetchIdentity(token.access_token!, token.token_type);
      const providerAccountId = identity.id;
      const existingIdentity = db.getIdentityByProviderAccount ? await db.getIdentityByProviderAccount("x", providerAccountId) : undefined;
      let canonicalOpenId: string;
      if (intent === LINK_MODE) {
        if (existingIdentity && existingIdentity.userOpenId !== activeUser!.openId) { redirectLinkError(res, "already_linked"); return; }
        canonicalOpenId = activeUser!.openId;
        if (!db.linkAccountIdentity) throw new Error("IDENTITY_LINK_UNAVAILABLE");
        await db.linkAccountIdentity({ userOpenId: canonicalOpenId, provider: "x", providerAccountId, providerUsername: identity.username ?? null, providerEmail: identity.confirmed_email ?? null });
        res.redirect(302, "/cuenta?linked=x"); return;
      }
      canonicalOpenId = await db.getPublicCanonicalOpenId("x", providerAccountId) ?? `x:${providerAccountId}`;
      const isNewPublicProfile = canonicalOpenId === `x:${providerAccountId}`;
      await db.upsertUser({ openId: canonicalOpenId, name: identity.name ?? identity.username ?? null, email: identity.confirmed_email ?? null, loginMethod: isNewPublicProfile ? "x" : undefined, lastSignedIn: new Date() });
      if (db.linkAccountIdentity) await db.linkAccountIdentity({ userOpenId: canonicalOpenId, provider: "x", providerAccountId, providerUsername: identity.username ?? null, providerEmail: identity.confirmed_email ?? null });
      const sessionToken = await sdk.createSessionToken(canonicalOpenId, { name: identity.name ?? identity.username ?? "X user", expiresInMs: ONE_YEAR_MS });
      res.cookie(COOKIE_NAME, sessionToken, { ...getSessionCookieOptions(req), maxAge: ONE_YEAR_MS });
      res.redirect(302, "/cuenta");
    } catch (callbackError) {
      console.error("[X OAuth] Callback failed", callbackError);
      const callbackErrorCode = callbackError instanceof Error && callbackError.message === "IDENTITY_ALREADY_LINKED" ? "already_linked" : "callback";
      if (intent === LINK_MODE) redirectLinkError(res, callbackErrorCode);
      else redirectError(res, callbackErrorCode);
    }
  });
}

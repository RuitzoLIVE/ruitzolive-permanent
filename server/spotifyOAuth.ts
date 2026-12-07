import crypto, { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import type { Express, Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";
import { COOKIE_NAME, SESSION_MAX_AGE_MS } from "@shared/const";
import { sdk } from "./_core/sdk";
import { ENV } from "./_core/env";
import { getSessionCookieOptions } from "./_core/cookies";
import { isTrustedOAuthCallbackUrl, oauthCallbackUrl } from "./_core/redirects";
import * as db from "./db";

const STATE_COOKIE = "__Host-spotify_oauth_state";
const INTENT_COOKIE = "__Host-spotify_oauth_intent";
const CALLBACK_PATH = "/api/auth/spotify/callback";
const LINK_MODE = "link";
const LOGIN_MODE = "login";
const LINK_SCOPES = "user-read-private user-read-email";
const CATALOG_SCOPES = "playlist-read-private user-read-private user-read-currently-playing user-read-recently-played user-top-read";
const TOKEN_URL = "https://accounts.spotify.com/api/token";
const AUTH_URL = "https://accounts.spotify.com/authorize";

type SpotifyTokenResponse = { access_token?: string; refresh_token?: string; expires_in?: number; error?: string };
type SpotifyMe = { id?: string; display_name?: string | null; email?: string | null; images?: Array<{ url?: string }> };
let tokenState: { accessToken: string; refreshToken: string; expiresAt: number } | null = null;
const pendingAuthorizations = new Map<string, { intent: "catalog" | "link" | "login"; userOpenId?: string; expiresAt: number }>();

function encryptionKey() { return createHash("sha256").update(ENV.cookieSecret || "spotify-refresh-token-fallback").digest(); }
function encryptRefreshToken(value: string) {
  const iv = randomBytes(12); const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map(part => part.toString("base64url")).join(".");
}
function decryptRefreshToken(value: string) {
  const [ivText, tagText, encryptedText] = value.split(".");
  if (!ivText || !tagText || !encryptedText) return null;
  try {
    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(ivText, "base64url"));
    decipher.setAuthTag(Buffer.from(tagText, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(encryptedText, "base64url")), decipher.final()]).toString("utf8");
  } catch { return null; }
}
async function persistRefreshToken(refreshToken: string) {
  try { await db.saveSpotifyOAuthToken(encryptRefreshToken(refreshToken)); }
  catch (error) { console.warn("[Spotify OAuth] Refresh token persistence unavailable", error instanceof Error ? error.message : "unknown"); }
}
function secureRequest(req: Request) { return req.protocol === "https" || String(req.headers["x-forwarded-proto"] ?? "").includes("https"); }
function redirectUri(req: Request) {
  if (ENV.spotifyRedirectUri && isTrustedOAuthCallbackUrl(ENV.spotifyRedirectUri, CALLBACK_PATH, ENV)) return ENV.spotifyRedirectUri;
  return oauthCallbackUrl(req, CALLBACK_PATH, ENV);
}
function basicAuth() { return `Basic ${Buffer.from(`${ENV.spotifyClientId}:${ENV.spotifyClientSecret}`).toString("base64")}`; }
function ownerOnly(openId: string) { return !ENV.isProduction || Boolean(ENV.ownerOpenId && openId === ENV.ownerOpenId); }
async function optionalAuthenticatedUser(req: Request) {
  try { return await sdk.authenticateRequest(req); }
  catch { return null; }
}

async function exchangeCode(code: string, uri: string) {
  const response = await fetch(TOKEN_URL, { method: "POST", headers: { Authorization: basicAuth(), "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: uri }), signal: AbortSignal.timeout(10_000) });
  const payload = await response.json().catch(() => ({})) as SpotifyTokenResponse;
  if (!response.ok || !payload.access_token) throw new Error(payload.error ?? "SPOTIFY_CODE_EXCHANGE_FAILED");
  return payload;
}
async function refreshAccessToken() {
  if (!tokenState) return null;
  const response = await fetch(TOKEN_URL, { method: "POST", headers: { Authorization: basicAuth(), "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: tokenState.refreshToken }), signal: AbortSignal.timeout(10_000) });
  const payload = await response.json().catch(() => ({})) as SpotifyTokenResponse;
  if (!response.ok || !payload.access_token) {
    if (payload.error === "invalid_grant") {
      tokenState = null;
      await db.clearSpotifyOAuthToken().catch(() => undefined);
    }
    return null;
  }
  tokenState = { accessToken: payload.access_token, refreshToken: payload.refresh_token ?? tokenState.refreshToken, expiresAt: Date.now() + Math.max(60, payload.expires_in ?? 3600) * 1000 };
  await persistRefreshToken(tokenState.refreshToken);
  return tokenState.accessToken;
}
export async function getSpotifyAccessToken() {
  if (!ENV.spotifyClientId || !ENV.spotifyClientSecret) return null;
  if (!tokenState) {
    const saved = await db.getSpotifyOAuthToken();
    const refreshToken = saved?.encryptedRefreshToken ? decryptRefreshToken(saved.encryptedRefreshToken) : null;
    if (refreshToken) tokenState = { accessToken: "", refreshToken, expiresAt: 0 };
  }
  if (tokenState && tokenState.expiresAt > Date.now() + 60_000) return tokenState.accessToken;
  return refreshAccessToken();
}
async function getSpotifyMe(accessToken: string) {
  const response = await fetch("https://api.spotify.com/v1/me", { headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" }, signal: AbortSignal.timeout(10_000) });
  const payload = await response.json().catch(() => ({})) as SpotifyMe & { error?: { message?: string } };
  if (!response.ok || !payload.id) throw new Error(payload.error?.message ?? "SPOTIFY_PROFILE_FAILED");
  return payload;
}

export async function invalidateSpotifyAccessToken() {
  tokenState = null;
  await db.clearSpotifyOAuthToken().catch(() => undefined);
}

export function registerSpotifyOAuthRoutes(app: Express) {
  app.get("/api/auth/spotify/start", async (req: Request, res: Response) => {
    if (!ENV.spotifyClientId || !ENV.spotifyClientSecret) { res.status(503).send("Spotify OAuth no está configurado"); return; }
    const intent = req.query.mode === LINK_MODE ? LINK_MODE : req.query.mode === LOGIN_MODE ? LOGIN_MODE : "catalog";
    const activeUser = intent === LOGIN_MODE ? null : await optionalAuthenticatedUser(req);
    if (intent === LINK_MODE && (!activeUser || activeUser.loginMethod === "manus")) { res.redirect(302, activeUser ? "/cuenta?authError=public_link_requires_social_account" : "/login?authError=spotify_link_requires_session"); return; }
    if (intent === "catalog" && (!activeUser || !ownerOnly(activeUser.openId))) { res.redirect(302, "/login?authError=spotify_owner_required"); return; }
    const state = randomBytes(32).toString("hex");
    if (activeUser || intent === LOGIN_MODE) {
      const expiresAt = Date.now() + 10 * 60 * 1000;
      pendingAuthorizations.set(state, { intent, userOpenId: activeUser?.openId, expiresAt });
      const cleanup = setTimeout(() => pendingAuthorizations.delete(state), 10 * 60 * 1000);
      cleanup.unref?.();
    }
    const options = { httpOnly: true, sameSite: "lax" as const, secure: secureRequest(req), path: "/", maxAge: 10 * 60 * 1000 };
    res.cookie(STATE_COOKIE, state, options); res.cookie(INTENT_COOKIE, intent, options);
    const url = new URL(AUTH_URL);
    url.search = new URLSearchParams({ response_type: "code", client_id: ENV.spotifyClientId, redirect_uri: redirectUri(req), state, scope: intent === "catalog" ? CATALOG_SCOPES : LINK_SCOPES, show_dialog: "true" }).toString();
    res.redirect(302, url.toString());
  });

  app.get(CALLBACK_PATH, async (req: Request, res: Response) => {
    const cookies = parseCookieHeader(req.headers.cookie ?? "");
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const intent = cookies[INTENT_COOKIE] === LINK_MODE ? LINK_MODE : cookies[INTENT_COOKIE] === LOGIN_MODE ? LOGIN_MODE : "catalog";
    const pending = state ? pendingAuthorizations.get(state) : undefined;
    if (pending) pendingAuthorizations.delete(state);
    const clear = { httpOnly: true, sameSite: "lax" as const, secure: secureRequest(req), path: "/" };
    res.clearCookie(STATE_COOKIE, clear); res.clearCookie(INTENT_COOKIE, clear);
    const loginErrorPath = intent === LINK_MODE ? "/cuenta?authError=spotify_state_error" : intent === LOGIN_MODE ? "/login?authError=spotify_state_error" : "/playlistbyruitzomusic?spotify=state_error";
    if (!state || !cookies[STATE_COOKIE] || state !== cookies[STATE_COOKIE]) { res.redirect(302, loginErrorPath); return; }
    if (!code) { res.redirect(302, intent === LINK_MODE ? "/cuenta?authError=spotify_denied" : intent === LOGIN_MODE ? "/login?authError=spotify_access_denied" : "/playlistbyruitzomusic?spotify=denied"); return; }
    try {
      const sessionUser = intent === LOGIN_MODE ? null : await optionalAuthenticatedUser(req);
      if (pending && pending.intent !== intent) { res.redirect(302, loginErrorPath); return; }
      if (sessionUser && pending && sessionUser.openId !== pending.userOpenId) { res.redirect(302, "/cuenta?authError=spotify_session_changed"); return; }
      const activeUser = sessionUser ?? (pending?.userOpenId ? await db.getUserByOpenId(pending.userOpenId) : undefined);
      if (intent === "catalog" && (!activeUser || !ownerOnly(activeUser.openId))) { res.redirect(302, "/login?authError=spotify_owner_required"); return; }
      if (intent === LINK_MODE && !activeUser) { res.redirect(302, "/login?authError=spotify_link_requires_session"); return; }
      if (intent === LINK_MODE && activeUser?.loginMethod === "manus") { res.redirect(302, "/cuenta?authError=public_link_requires_social_account"); return; }
      const payload = await exchangeCode(code, redirectUri(req));
      // A public account link only needs the one-time access token to identify
      // the Spotify account. It must never replace the owner-managed catalog
      // token stored in spotify_oauth_tokens.
      if (intent === LINK_MODE) {
        const identity = await getSpotifyMe(payload.access_token!);
        const existing = await db.getIdentityByProviderAccount("spotify", identity.id!);
        if (existing && existing.userOpenId !== activeUser!.openId) { res.redirect(302, "/cuenta?authError=spotify_already_linked"); return; }
        await db.linkAccountIdentity({ userOpenId: activeUser!.openId, provider: "spotify", providerAccountId: identity.id!, providerUsername: identity.display_name ?? null, providerEmail: identity.email ?? null, providerAvatarUrl: identity.images?.[0]?.url ?? null });
        res.redirect(302, "/cuenta?linked=spotify"); return;
      }
      if (intent === LOGIN_MODE) {
        const identity = await getSpotifyMe(payload.access_token!);
        const canonicalOpenId = await db.getPublicCanonicalOpenId("spotify", identity.id!);
        const existingIdentity = await db.getIdentityByProviderAccount("spotify", identity.id!);
        if (existingIdentity && !canonicalOpenId) throw new Error("SPOTIFY_ACCOUNT_REQUIRES_LINK");
        const openId = canonicalOpenId ?? `spotify:${identity.id}`;
        const displayName = identity.display_name ?? identity.id ?? "Spotify user";
        await db.upsertUser({ openId, name: displayName, email: identity.email ?? null, loginMethod: canonicalOpenId ? undefined : "spotify", lastSignedIn: new Date() });
        await db.linkAccountIdentity({ userOpenId: openId, provider: "spotify", providerAccountId: identity.id!, providerUsername: identity.display_name ?? null, providerEmail: identity.email ?? null, providerAvatarUrl: identity.images?.[0]?.url ?? null });
        const sessionToken = await sdk.createSessionToken(openId, { name: displayName, expiresInMs: SESSION_MAX_AGE_MS });
        res.cookie(COOKIE_NAME, sessionToken, { ...getSessionCookieOptions(req), maxAge: SESSION_MAX_AGE_MS });
        res.redirect(302, "/cuenta?auth=spotify"); return;
      }
      const previousRefreshToken = tokenState?.refreshToken;
      if (!payload.refresh_token && !previousRefreshToken) throw new Error("SPOTIFY_REFRESH_TOKEN_MISSING");
      const identity = await getSpotifyMe(payload.access_token!);
      if (identity.id !== "dlf3vrcxkqrlue59wqhw3hp4e") throw new Error("SPOTIFY_PROFILE_MISMATCH");
      tokenState = { accessToken: payload.access_token!, refreshToken: payload.refresh_token ?? previousRefreshToken!, expiresAt: Date.now() + Math.max(60, payload.expires_in ?? 3600) * 1000 };
      await persistRefreshToken(tokenState.refreshToken);
      res.redirect(302, "/playlistbyruitzomusic?spotify=connected");
    } catch (error) {
      const code = error instanceof Error ? error.message.toLowerCase().replace(/[^a-z0-9_]+/g, "_").slice(0, 48) : "unknown";
      console.error("[Spotify OAuth] callback failed", code);
      res.redirect(302, intent === LINK_MODE ? `/cuenta?authError=spotify_${code}` : intent === LOGIN_MODE ? `/login?authError=spotify_${code}` : `/playlistbyruitzomusic?spotify=${code === "spotify_profile_mismatch" ? "profile_mismatch" : "error"}`);
    }
  });
}

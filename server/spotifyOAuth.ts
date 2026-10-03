import crypto, { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import type { Express, Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";
import { sdk } from "./_core/sdk";
import { ENV } from "./_core/env";
import { getSpotifyOAuthToken, saveSpotifyOAuthToken } from "./db";

const STATE_COOKIE = "__Host-spotify_oauth_state";
const CALLBACK_PATH = "/api/auth/spotify/callback";
const SCOPES = "playlist-read-private playlist-read-collaborative";
const TOKEN_URL = "https://accounts.spotify.com/api/token";
const AUTH_URL = "https://accounts.spotify.com/authorize";

type SpotifyTokenResponse = { access_token?: string; refresh_token?: string; expires_in?: number; token_type?: string; error?: string };
let tokenState: { accessToken: string; refreshToken: string; expiresAt: number } | null = null;

function encryptionKey() {
  return createHash("sha256").update(ENV.cookieSecret || "spotify-refresh-token-fallback").digest();
}

function encryptRefreshToken(value: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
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
  } catch {
    return null;
  }
}

async function persistRefreshToken(refreshToken: string) {
  try { await saveSpotifyOAuthToken(encryptRefreshToken(refreshToken)); }
  catch (error) { console.warn("[Spotify OAuth] Refresh token persistence unavailable", error instanceof Error ? error.message : "unknown"); }
}

function isAuthorizedOwner(openId: string) {
  return !ENV.isProduction || Boolean(ENV.ownerOpenId && openId === ENV.ownerOpenId);
}

function secureRequest(req: Request) {
  return req.protocol === "https" || String(req.headers["x-forwarded-proto"] ?? "").includes("https");
}

function redirectUri(req: Request) {
  if (ENV.spotifyRedirectUri) return ENV.spotifyRedirectUri;
  const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "");
  const protocol = String(req.headers["x-forwarded-proto"] ?? req.protocol ?? "https").split(",")[0];
  return `${protocol}://${host}${CALLBACK_PATH}`;
}

function basicAuth() {
  return `Basic ${Buffer.from(`${ENV.spotifyClientId}:${ENV.spotifyClientSecret}`).toString("base64")}`;
}

async function exchangeCode(code: string, uri: string) {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { Authorization: basicAuth(), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: uri }),
    signal: AbortSignal.timeout(10_000),
  });
  const payload = await response.json().catch(() => ({})) as SpotifyTokenResponse;
  if (!response.ok || !payload.access_token || !payload.refresh_token) throw new Error(payload.error ?? "SPOTIFY_CODE_EXCHANGE_FAILED");
  return payload;
}

async function refreshAccessToken() {
  if (!tokenState) return null;
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { Authorization: basicAuth(), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: tokenState.refreshToken }),
    signal: AbortSignal.timeout(10_000),
  });
  const payload = await response.json().catch(() => ({})) as SpotifyTokenResponse;
  if (!response.ok || !payload.access_token) {
    tokenState = null;
    return null;
  }
  tokenState = { accessToken: payload.access_token, refreshToken: payload.refresh_token ?? tokenState.refreshToken, expiresAt: Date.now() + Math.max(60, payload.expires_in ?? 3600) * 1000 };
  await persistRefreshToken(tokenState.refreshToken);
  return tokenState.accessToken;
}

export async function getSpotifyAccessToken() {
  if (!ENV.spotifyClientId || !ENV.spotifyClientSecret) return null;
  if (!tokenState) {
    const saved = await getSpotifyOAuthToken();
    const refreshToken = saved?.encryptedRefreshToken ? decryptRefreshToken(saved.encryptedRefreshToken) : null;
    if (refreshToken) tokenState = { accessToken: "", refreshToken, expiresAt: 0 };
  }
  if (tokenState && tokenState.expiresAt > Date.now() + 60_000) return tokenState.accessToken;
  return refreshAccessToken();
}

export function registerSpotifyOAuthRoutes(app: Express) {
  app.get("/api/auth/spotify/start", async (req: Request, res: Response) => {
    if (!ENV.spotifyClientId || !ENV.spotifyClientSecret) { res.status(503).send("Spotify OAuth no está configurado"); return; }
    const user = await sdk.authenticateRequest(req);
    if (!user || !isAuthorizedOwner(user.openId)) { res.redirect(302, "/login?authError=spotify_owner_required"); return; }
    const state = crypto.randomBytes(32).toString("hex");
    const uri = redirectUri(req);
    res.cookie(STATE_COOKIE, state, { httpOnly: true, sameSite: "lax", secure: secureRequest(req), path: "/", maxAge: 10 * 60 * 1000 });
    const url = new URL(AUTH_URL);
    url.search = new URLSearchParams({ response_type: "code", client_id: ENV.spotifyClientId, redirect_uri: uri, state, scope: SCOPES, show_dialog: "true" }).toString();
    res.redirect(302, url.toString());
  });

  app.get(CALLBACK_PATH, async (req: Request, res: Response) => {
    const cookies = parseCookieHeader(req.headers.cookie ?? "");
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const clear = { httpOnly: true, sameSite: "lax" as const, secure: secureRequest(req), path: "/" };
    res.clearCookie(STATE_COOKIE, clear);
    if (!state || !cookies[STATE_COOKIE] || state !== cookies[STATE_COOKIE]) { res.redirect(302, "/playlistbyruitzomusic?spotify=state_error"); return; }
    if (!code) { res.redirect(302, "/playlistbyruitzomusic?spotify=denied"); return; }
    try {
      const user = await sdk.authenticateRequest(req);
      if (!user || !isAuthorizedOwner(user.openId)) { res.redirect(302, "/login?authError=spotify_owner_required"); return; }
      const payload = await exchangeCode(code, redirectUri(req));
      tokenState = { accessToken: payload.access_token!, refreshToken: payload.refresh_token!, expiresAt: Date.now() + Math.max(60, payload.expires_in ?? 3600) * 1000 };
      await persistRefreshToken(tokenState.refreshToken);
      res.redirect(302, "/playlistbyruitzomusic?spotify=connected");
    } catch (error) {
      console.error("[Spotify OAuth] callback failed", error instanceof Error ? error.message : "unknown");
      res.redirect(302, "/playlistbyruitzomusic?spotify=error");
    }
  });
}

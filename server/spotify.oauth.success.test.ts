import { beforeEach, describe, expect, it, vi } from "vitest";

const { authenticateRequest, getUserByOpenId, getSpotifyOAuthToken, saveSpotifyOAuthToken, clearSpotifyOAuthToken, getIdentityByProviderAccount, getPublicCanonicalOpenId, linkAccountIdentity, upsertUser, createSessionToken } = vi.hoisted(() => ({
  authenticateRequest: vi.fn(),
  getUserByOpenId: vi.fn(),
  getSpotifyOAuthToken: vi.fn(),
  saveSpotifyOAuthToken: vi.fn(),
  clearSpotifyOAuthToken: vi.fn(),
  getIdentityByProviderAccount: vi.fn(),
  getPublicCanonicalOpenId: vi.fn(),
  linkAccountIdentity: vi.fn(),
  upsertUser: vi.fn(),
  createSessionToken: vi.fn(),
}));

vi.mock("./db", () => ({ getUserByOpenId, getSpotifyOAuthToken, saveSpotifyOAuthToken, clearSpotifyOAuthToken, getIdentityByProviderAccount, getPublicCanonicalOpenId, linkAccountIdentity, upsertUser }));
vi.mock("./_core/sdk", () => ({ sdk: { authenticateRequest, createSessionToken } }));

import { registerSpotifyOAuthRoutes } from "./spotifyOAuth";

type Handler = (req: any, res: any) => Promise<unknown> | unknown;
function responseDouble() {
  return {
    statusCode: 200,
    redirectLocation: undefined as string | undefined,
    cookies: [] as string[],
    cookie(name: string, value: string) { this.cookies.push(`${name}=${value}`); return this; },
    clearCookie() { return this; },
    redirect(status: number, location: string) { this.statusCode = status; this.redirectLocation = location; return this; },
    status(status: number) { this.statusCode = status; return this; },
    send() { return this; },
  };
}
function installSpotifyFetch() {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input: URL | RequestInfo) => {
    const url = String(input);
    if (url.includes("accounts.spotify.com/api/token")) return new Response(JSON.stringify({ access_token: "link-access", refresh_token: "link-refresh", expires_in: 3600 }), { status: 200 });
    return new Response(JSON.stringify({ id: "spotify-123", display_name: "Ruitzo", email: "spotify@example.com", images: [{ url: "https://i.scdn.co/image/avatar" }] }), { status: 200 });
  });
}

describe("Spotify OAuth callback", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    authenticateRequest.mockReset().mockResolvedValue({ openId: "google:primary", loginMethod: "google" });
    getUserByOpenId.mockReset().mockResolvedValue({ openId: "google:primary", loginMethod: "google" });
    getSpotifyOAuthToken.mockReset().mockResolvedValue(undefined);
    saveSpotifyOAuthToken.mockReset().mockResolvedValue(undefined);
    clearSpotifyOAuthToken.mockReset().mockResolvedValue(true);
    getIdentityByProviderAccount.mockReset().mockResolvedValue(undefined);
    getPublicCanonicalOpenId.mockReset().mockResolvedValue(undefined);
    linkAccountIdentity.mockReset().mockResolvedValue(undefined);
    upsertUser.mockReset().mockResolvedValue(undefined);
    createSessionToken.mockReset().mockResolvedValue("spotify-session-token");
  });

  it("links Spotify to the active public account without overwriting the catalog token", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerSpotifyOAuthRoutes(app);
    const res = responseDouble();
    installSpotifyFetch();

    await routes.get("/api/auth/spotify/callback")!({
      query: { code: "one-time-code", state: "expected-state" },
      headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: "__Host-spotify_oauth_state=expected-state; __Host-spotify_oauth_intent=link" },
      protocol: "https",
    }, res);

    expect(linkAccountIdentity).toHaveBeenCalledWith(expect.objectContaining({ userOpenId: "google:primary", provider: "spotify", providerAccountId: "spotify-123" }));
    expect(saveSpotifyOAuthToken).not.toHaveBeenCalled();
    expect(res.redirectLocation).toBe("/cuenta?linked=spotify");
  });

  it("creates a shared session for a new Spotify account", async () => {
    authenticateRequest.mockResolvedValue(null);
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerSpotifyOAuthRoutes(app);
    const startResponse = responseDouble();
    const fetchMock = installSpotifyFetch();

    await routes.get("/api/auth/spotify/start")!({ query: { mode: "login" }, headers: { host: "ruitzolive-3udqnblu.manus.space" }, protocol: "https" }, startResponse);
    const stateCookie = startResponse.cookies.find(cookie => cookie.startsWith("__Host-spotify_oauth_state="))!;
    const state = stateCookie.split("=")[1];
    const callbackResponse = responseDouble();
    await routes.get("/api/auth/spotify/callback")!({ query: { code: "one-time-code", state }, headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: `${stateCookie}; __Host-spotify_oauth_intent=login` }, protocol: "https" }, callbackResponse);

    expect(new URL(startResponse.redirectLocation!).searchParams.get("scope")).toBe("user-read-private user-read-email");
    expect(upsertUser).toHaveBeenCalledWith(expect.objectContaining({ openId: "spotify:spotify-123", loginMethod: "spotify" }));
    expect(createSessionToken).toHaveBeenCalledWith("spotify:spotify-123", expect.anything());
    expect(callbackResponse.cookies.some(cookie => cookie.startsWith("app_session_id=spotify-session-token"))).toBe(true);
    expect(callbackResponse.redirectLocation).toBe("/cuenta?auth=spotify");
    fetchMock.mockRestore();
  });

  it("starts public Spotify login when the optional session check rejects", async () => {
    authenticateRequest.mockRejectedValue(new Error("Invalid session cookie"));
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerSpotifyOAuthRoutes(app);
    const res = responseDouble();

    await routes.get("/api/auth/spotify/start")!({ query: { mode: "login" }, headers: { host: "ruitzolive-3udqnblu.manus.space" }, protocol: "https" }, res);

    expect(res.statusCode).toBe(302);
    expect(new URL(res.redirectLocation!).hostname).toBe("accounts.spotify.com");
  });

  it("rejects a Spotify identity already linked to a different profile", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerSpotifyOAuthRoutes(app);
    const res = responseDouble();
    installSpotifyFetch();
    getIdentityByProviderAccount.mockResolvedValue({ userOpenId: "discord:other" });

    await routes.get("/api/auth/spotify/callback")!({
      query: { code: "one-time-code", state: "expected-state" },
      headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: "__Host-spotify_oauth_state=expected-state; __Host-spotify_oauth_intent=link" },
      protocol: "https",
    }, res);

    expect(linkAccountIdentity).not.toHaveBeenCalled();
    expect(res.redirectLocation).toBe("/cuenta?authError=spotify_already_linked");
  });

  it("rejects a callback whose browser state does not match", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerSpotifyOAuthRoutes(app);
    const res = responseDouble();

    await routes.get("/api/auth/spotify/callback")!({
      query: { code: "one-time-code", state: "wrong" },
      headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: "__Host-spotify_oauth_state=expected; __Host-spotify_oauth_intent=link" },
      protocol: "https",
    }, res);

    expect(linkAccountIdentity).not.toHaveBeenCalled();
    expect(res.redirectLocation).toBe("/cuenta?authError=spotify_state_error");
  });

  it("recovers the active account when the provider return omits the session cookie", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerSpotifyOAuthRoutes(app);
    const startResponse = responseDouble();
    await routes.get("/api/auth/spotify/start")!({ query: { mode: "link" }, headers: { host: "ruitzolive-3udqnblu.manus.space" }, protocol: "https" }, startResponse);
    const stateCookie = startResponse.cookies.find(cookie => cookie.startsWith("__Host-spotify_oauth_state="))!;
    const state = stateCookie.split("=")[1];
    authenticateRequest.mockResolvedValue(null);
    installSpotifyFetch();
    const callbackResponse = responseDouble();
    await routes.get("/api/auth/spotify/callback")!({ query: { code: "one-time-code", state }, headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: `${stateCookie}; __Host-spotify_oauth_intent=link` }, protocol: "https" }, callbackResponse);
    expect(getUserByOpenId).toHaveBeenCalledWith("google:primary");
    expect(linkAccountIdentity).toHaveBeenCalledWith(expect.objectContaining({ userOpenId: "google:primary", provider: "spotify" }));
    expect(callbackResponse.redirectLocation).toBe("/cuenta?linked=spotify");
  });

  it("requests the catalog scopes required by the current playlists endpoint", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerSpotifyOAuthRoutes(app);
    const res = responseDouble();

    await routes.get("/api/auth/spotify/start")!({ query: { mode: "catalog" }, headers: { host: "ruitzolive-3udqnblu.manus.space" }, protocol: "https" }, res);

    const location = new URL(res.redirectLocation!);
    expect(location.hostname).toBe("accounts.spotify.com");
    expect(location.searchParams.get("scope")).toBe("playlist-read-private user-read-private user-read-currently-playing user-read-recently-played user-top-read");
  });

  it("does not replace the catalog token when the authorized Spotify profile is different", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerSpotifyOAuthRoutes(app);
    const startResponse = responseDouble();
    await routes.get("/api/auth/spotify/start")!({ query: { mode: "catalog" }, headers: { host: "ruitzolive-3udqnblu.manus.space" }, protocol: "https" }, startResponse);
    const stateCookie = startResponse.cookies.find(cookie => cookie.startsWith("__Host-spotify_oauth_state="))!;
    const state = stateCookie.split("=")[1];
    installSpotifyFetch();
    const callbackResponse = responseDouble();

    await routes.get("/api/auth/spotify/callback")!({ query: { code: "one-time-code", state }, headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: `${stateCookie}; __Host-spotify_oauth_intent=catalog` }, protocol: "https" }, callbackResponse);

    expect(saveSpotifyOAuthToken).not.toHaveBeenCalled();
    expect(callbackResponse.redirectLocation).toBe("/playlistbyruitzomusic?spotify=profile_mismatch");
  });
});

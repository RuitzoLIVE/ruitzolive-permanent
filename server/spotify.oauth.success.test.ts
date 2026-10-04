import { beforeEach, describe, expect, it, vi } from "vitest";

const { authenticateRequest, getSpotifyOAuthToken, saveSpotifyOAuthToken, getIdentityByProviderAccount, linkAccountIdentity } = vi.hoisted(() => ({
  authenticateRequest: vi.fn(),
  getSpotifyOAuthToken: vi.fn(),
  saveSpotifyOAuthToken: vi.fn(),
  getIdentityByProviderAccount: vi.fn(),
  linkAccountIdentity: vi.fn(),
}));

vi.mock("./db", () => ({ getSpotifyOAuthToken, saveSpotifyOAuthToken, getIdentityByProviderAccount, linkAccountIdentity }));
vi.mock("./_core/sdk", () => ({ sdk: { authenticateRequest } }));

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
    getSpotifyOAuthToken.mockReset().mockResolvedValue(undefined);
    saveSpotifyOAuthToken.mockReset().mockResolvedValue(undefined);
    getIdentityByProviderAccount.mockReset().mockResolvedValue(undefined);
    linkAccountIdentity.mockReset().mockResolvedValue(undefined);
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
});

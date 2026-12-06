import { beforeEach, describe, expect, it, vi } from "vitest";

const { authenticateRequest } = vi.hoisted(() => ({
  authenticateRequest: vi.fn(),
}));

vi.mock("./_core/env", () => ({
  ENV: {
    appId: "test-app",
    cookieSecret: "test-cookie-secret",
    databaseUrl: "",
    oAuthServerUrl: "https://api.manus.im",
    ownerOpenId: "owner:test",
    isProduction: false,
    publicAppUrl: "https://ruitzolive-3udqnblu.manus.space",
    forgeApiUrl: "",
    forgeApiKey: "",
    lastfmApiKey: "",
    googleOAuthClientId: "google-client",
    googleOAuthClientSecret: "google-secret",
    discordOAuthClientId: "discord-client",
    discordOAuthClientSecret: "discord-secret",
    twitchOAuthClientId: "twitch-client",
    twitchOAuthClientSecret: "twitch-secret",
    kickOAuthClientId: "kick-client",
    kickOAuthClientSecret: "kick-secret",
    xOAuthClientId: "x-client",
    xOAuthClientSecret: "x-secret",
    spotifyClientId: "spotify-client",
    spotifyClientSecret: "spotify-secret",
    spotifyRedirectUri: "",
  },
}));

vi.mock("./_core/sdk", () => ({
  sdk: {
    authenticateRequest,
    createSessionToken: vi.fn(),
    exchangeCodeForToken: vi.fn(),
    getUserInfo: vi.fn(),
  },
}));

vi.mock("./db", () => ({
  getIdentityByProviderAccount: vi.fn(),
  getPublicCanonicalOpenId: vi.fn(),
  getUserByOpenId: vi.fn(),
  linkAccountIdentity: vi.fn(),
  saveSpotifyOAuthToken: vi.fn(),
  upsertUser: vi.fn(),
}));

import { registerOAuthRoutes } from "./_core/oauth";
import { registerXOAuthRoutes } from "./_core/xOAuth";

type Handler = (req: any, res: any) => Promise<unknown> | unknown;
type CookieRecord = { name: string; value: string };

type OAuthCase = {
  provider: string;
  startPath: string;
  callbackPath: string;
  authorizeHost: string;
  callbackError: string;
  expectedErrorFragment: string;
  stateCookie: string;
};

const cases: OAuthCase[] = [
  {
    provider: "Google",
    startPath: "/api/auth/google/start",
    callbackPath: "/api/auth/google/callback",
    authorizeHost: "accounts.google.com",
    callbackError: "access_denied",
    expectedErrorFragment: "google_access_denied",
    stateCookie: "__Host-google_oauth_state",
  },
  {
    provider: "Discord",
    startPath: "/api/auth/discord/start",
    callbackPath: "/api/auth/discord/callback",
    authorizeHost: "discord.com",
    callbackError: "access_denied",
    expectedErrorFragment: "discord_access_denied",
    stateCookie: "__Host-discord_oauth_state",
  },
  {
    provider: "Twitch",
    startPath: "/api/auth/twitch/start",
    callbackPath: "/api/auth/twitch/callback",
    authorizeHost: "id.twitch.tv",
    callbackError: "access_denied",
    expectedErrorFragment: "twitch_access_denied",
    stateCookie: "__Host-twitch_oauth_state",
  },
  {
    provider: "Kick",
    startPath: "/api/auth/kick/start",
    callbackPath: "/api/auth/kick/callback",
    authorizeHost: "id.kick.com",
    callbackError: "access_denied",
    expectedErrorFragment: "kick_access_denied",
    stateCookie: "__Host-kick_oauth_state",
  },
  {
    provider: "X",
    startPath: "/api/auth/x/start",
    callbackPath: "/api/auth/x/callback",
    authorizeHost: "x.com",
    callbackError: "access_denied",
    expectedErrorFragment: "x_access_denied",
    stateCookie: "__Host-x_oauth_state",
  },
  {
    provider: "Spotify",
    startPath: "/api/auth/spotify/start",
    callbackPath: "/api/auth/spotify/callback",
    authorizeHost: "accounts.spotify.com",
    callbackError: "access_denied",
    expectedErrorFragment: "spotify=denied",
    stateCookie: "__Host-spotify_oauth_state",
  },
];

function responseDouble() {
  const cookies: CookieRecord[] = [];
  return {
    statusCode: 200,
    redirectLocation: undefined as string | undefined,
    cookies,
    cleared: [] as string[],
    cookie(name: string, value: unknown) {
      cookies.push({ name, value: String(value) });
      return this;
    },
    clearCookie(name: string) {
      this.cleared.push(name);
      return this;
    },
    redirect(status: number, location: string) {
      this.statusCode = status;
      this.redirectLocation = location;
      return this;
    },
    status(status: number) {
      this.statusCode = status;
      return this;
    },
    send() {
      return this;
    },
    json() {
      return this;
    },
  };
}

function cookieHeader(cookies: CookieRecord[]) {
  return cookies.map(({ name, value }) => `${name}=${value}`).join("; ");
}

describe("OAuth provider flow smoke test", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    authenticateRequest
      .mockReset()
      .mockResolvedValue({ openId: "owner:test", loginMethod: "discord" });
  });

  it.each(cases)(
    "completes the start and safe denial path for $provider",
    async oauthCase => {
      const routes = new Map<string, Handler>();
      const app = {
        get(path: string, handler: Handler) {
          routes.set(path, handler);
        },
      } as any;
      registerOAuthRoutes(app);
      registerXOAuthRoutes(app);

      const startResponse = responseDouble();
      await routes.get(oauthCase.startPath)!(
        {
          query: {},
          headers: { host: "ruitzolive-3udqnblu.manus.space" },
          protocol: "https",
        },
        startResponse
      );

      expect(startResponse.statusCode).toBe(302);
      expect(startResponse.redirectLocation).toBeTruthy();
      const authorizeUrl = new URL(startResponse.redirectLocation!);
      expect(authorizeUrl.hostname).toBe(oauthCase.authorizeHost);
      expect(authorizeUrl.searchParams.get("response_type")).toBe("code");
      expect(authorizeUrl.searchParams.get("redirect_uri")).toBe(
        `https://ruitzolive-3udqnblu.manus.space${oauthCase.callbackPath}`
      );
      expect(authorizeUrl.searchParams.get("state")).toBeTruthy();
      expect(
        startResponse.cookies.some(
          cookie => cookie.name === oauthCase.stateCookie
        )
      ).toBe(true);

      const callbackResponse = responseDouble();
      const state = startResponse.cookies.find(
        cookie => cookie.name === oauthCase.stateCookie
      )?.value;
      await routes.get(oauthCase.callbackPath)!(
        {
          query:
            oauthCase.provider === "Spotify"
              ? { state, error: oauthCase.callbackError }
              : { error: oauthCase.callbackError },
          headers: {
            host: "ruitzolive-3udqnblu.manus.space",
            cookie: cookieHeader(startResponse.cookies),
          },
          protocol: "https",
        },
        callbackResponse
      );

      expect(callbackResponse.statusCode).toBe(302);
      expect(callbackResponse.redirectLocation).toContain(
        oauthCase.expectedErrorFragment
      );
      expect(callbackResponse.redirectLocation).not.toMatch(/^https?:\/\//);
    }
  );
});

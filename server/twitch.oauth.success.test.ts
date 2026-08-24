import { beforeEach, describe, expect, it, vi } from "vitest";

const { upsertUser, createSessionToken, getPublicCanonicalOpenId, getIdentityByProviderAccount, linkAccountIdentity, authenticateRequest } = vi.hoisted(() => ({
  upsertUser: vi.fn(),
  createSessionToken: vi.fn(),
  getPublicCanonicalOpenId: vi.fn(),
  getIdentityByProviderAccount: vi.fn(),
  linkAccountIdentity: vi.fn(),
  authenticateRequest: vi.fn(),
}));

vi.mock("./db", () => ({ upsertUser, getPublicCanonicalOpenId, getIdentityByProviderAccount, linkAccountIdentity }));
vi.mock("./_core/sdk", () => ({ sdk: { createSessionToken, authenticateRequest } }));

import { registerTwitchOAuthRoutes } from "./_core/twitchOAuth";

type Handler = (req: any, res: any) => Promise<unknown> | unknown;

function responseDouble() {
  return {
    statusCode: 200,
    redirectLocation: undefined as string | undefined,
    sessionCookie: undefined as unknown,
    cookie(_name: string, value: unknown) { this.sessionCookie = value; return this; },
    clearCookie() { return this; },
    redirect(status: number, location: string) { this.statusCode = status; this.redirectLocation = location; return this; },
    status(status: number) { this.statusCode = status; return this; },
    send() { return this; },
  };
}

function installIdentityFetch() {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input: URL | RequestInfo) => {
    const url = String(input);
    if (url.endsWith("/oauth2/token")) {
      return new Response(JSON.stringify({ access_token: "twitch-access", token_type: "bearer" }), { status: 200 });
    }
    return new Response(JSON.stringify({ data: [{ id: "984", login: "ruitzo", display_name: "RuitzoLIVE", email: "hello@example.com", profile_image_url: "https://cdn.twitch.tv/avatar.png" }] }), { status: 200 });
  });
}

describe("Twitch OAuth successful callback", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    upsertUser.mockReset();
    getPublicCanonicalOpenId.mockReset().mockResolvedValue(undefined);
    getIdentityByProviderAccount.mockReset().mockResolvedValue(undefined);
    linkAccountIdentity.mockReset().mockResolvedValue(undefined);
    createSessionToken.mockReset().mockResolvedValue("twitch-session-token");
    authenticateRequest.mockReset().mockResolvedValue(null);
  });

  it("exchanges the code, records a Twitch identity and starts the shared session", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerTwitchOAuthRoutes(app);
    const res = responseDouble();
    const fetchMock = installIdentityFetch();

    await routes.get("/api/auth/twitch/callback")!({
      query: { code: "one-time-code", state: "expected-state" },
      headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: "__Host-twitch_oauth_state=expected-state" },
      protocol: "https",
    }, res);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(upsertUser).toHaveBeenCalledWith(expect.objectContaining({ openId: "twitch:984", name: "RuitzoLIVE", loginMethod: "twitch" }));
    expect(linkAccountIdentity).toHaveBeenCalledWith(expect.objectContaining({ userOpenId: "twitch:984", provider: "twitch", providerAccountId: "984" }));
    expect(createSessionToken).toHaveBeenCalledWith("twitch:984", expect.objectContaining({ expiresInMs: expect.any(Number) }));
    expect(res.sessionCookie).toBe("twitch-session-token");
    expect(res.redirectLocation).toBe("/cuenta");
  });

  it("rejects a Twitch identity already linked to a different public profile", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerTwitchOAuthRoutes(app);
    const res = responseDouble();
    installIdentityFetch();
    authenticateRequest.mockResolvedValue({ openId: "google:primary", loginMethod: "google" });
    getIdentityByProviderAccount.mockResolvedValue({ userOpenId: "discord:other" });

    await routes.get("/api/auth/twitch/callback")!({
      query: { code: "one-time-code", state: "expected-state" },
      headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: "__Host-twitch_oauth_state=expected-state; __Host-twitch_oauth_intent=link" },
      protocol: "https",
    }, res);

    expect(linkAccountIdentity).not.toHaveBeenCalled();
    expect(res.redirectLocation).toBe("/cuenta?authError=twitch_already_linked");
  });

  it("returns visitors to login when Twitch cancels authorization", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerTwitchOAuthRoutes(app);
    const res = responseDouble();

    await routes.get("/api/auth/twitch/callback")!({
      query: { error: "access_denied" },
      headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: "" },
      protocol: "https",
    }, res);

    expect(res.redirectLocation).toBe("/login?authError=twitch_access_denied");
    expect(upsertUser).not.toHaveBeenCalled();
  });

  it("rejects callbacks whose state does not match the protected browser state", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerTwitchOAuthRoutes(app);
    const res = responseDouble();

    await routes.get("/api/auth/twitch/callback")!({
      query: { code: "one-time-code", state: "wrong-state" },
      headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: "__Host-twitch_oauth_state=expected-state" },
      protocol: "https",
    }, res);

    expect(res.statusCode).toBe(403);
    expect(upsertUser).not.toHaveBeenCalled();
  });
});

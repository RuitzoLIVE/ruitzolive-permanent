import { beforeEach, describe, expect, it, vi } from "vitest";

const { upsertUser, createSessionToken, getPublicCanonicalOpenId, linkAccountIdentity } = vi.hoisted(() => ({
  upsertUser: vi.fn(),
  createSessionToken: vi.fn(),
  getPublicCanonicalOpenId: vi.fn(),
  linkAccountIdentity: vi.fn(),
}));

vi.mock("./db", () => ({ upsertUser, getPublicCanonicalOpenId, linkAccountIdentity }));
vi.mock("./_core/sdk", () => ({ sdk: { createSessionToken } }));

import { registerDiscordOAuthRoutes } from "./_core/discordOAuth";

type Handler = (req: any, res: any) => Promise<unknown> | unknown;

function responseDouble() {
  return {
    statusCode: 200,
    redirectLocation: undefined as string | undefined,
    sessionCookie: undefined as unknown,
    cleared: [] as string[],
    cookie(_name: string, value: unknown) { this.sessionCookie = value; return this; },
    clearCookie(name: string) { this.cleared.push(name); return this; },
    redirect(status: number, location: string) { this.statusCode = status; this.redirectLocation = location; return this; },
    status(status: number) { this.statusCode = status; return this; },
    send() { return this; },
  };
}

describe("Discord OAuth successful callback", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    upsertUser.mockReset();
    getPublicCanonicalOpenId.mockReset().mockResolvedValue(undefined);
    linkAccountIdentity.mockReset().mockResolvedValue(undefined);
    createSessionToken.mockReset().mockResolvedValue("discord-session-token");
  });

  it("exchanges the code, loads /users/@me, upserts the identity and emits the shared session cookie", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerDiscordOAuthRoutes(app);
    const res = responseDouble();
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input: URL | RequestInfo) => {
      const url = String(input);
      if (url.endsWith("/oauth2/token")) {
        return new Response(JSON.stringify({ access_token: "discord-access", token_type: "Bearer" }), { status: 200 });
      }
      return new Response(JSON.stringify({ id: "123", username: "Ruitzo", global_name: "RuitzoLIVE", email: "user@example.com", avatar: "avatar-hash", avatar_decoration_data: { sku_id: "123456789", asset: "decoration_asset" }, verified: true }), { status: 200 });
    });

    await routes.get("/api/auth/discord/callback")!({
      query: { code: "one-time-code", state: "expected-state" },
      headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: "__Host-discord_oauth_state=expected-state" },
      protocol: "https",
    }, res);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(upsertUser).toHaveBeenCalledWith(expect.objectContaining({
      openId: "discord:123",
      name: "RuitzoLIVE",
      email: "user@example.com",
      loginMethod: "discord",
    }));
    expect(linkAccountIdentity).toHaveBeenCalledWith(expect.objectContaining({
      provider: "discord",
      providerAvatarUrl: "https://cdn.discordapp.com/avatars/123/avatar-hash.png?size=256",
      providerAvatarDecorationUrl: "https://cdn.discordapp.com/avatar-decoration-presets/decoration_asset.png?size=256&passthrough=true",
    }));
    expect(createSessionToken).toHaveBeenCalledWith("discord:123", expect.objectContaining({ expiresInMs: expect.any(Number) }));
    expect(res.sessionCookie).toBe("discord-session-token");
    expect(res.redirectLocation).toBe("/cuenta");
  });

  it("conserva el avatar estándar sin decoración cuando Discord no entrega ese dato opcional", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerDiscordOAuthRoutes(app);
    const res = responseDouble();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input: URL | RequestInfo) => {
      if (String(input).endsWith("/oauth2/token")) return new Response(JSON.stringify({ access_token: "discord-access", token_type: "Bearer" }), { status: 200 });
      return new Response(JSON.stringify({ id: "124", username: "SinDecoracion", avatar: "base-avatar" }), { status: 200 });
    });

    await routes.get("/api/auth/discord/callback")!({
      query: { code: "one-time-code", state: "expected-state" },
      headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: "__Host-discord_oauth_state=expected-state" },
      protocol: "https",
    }, res);

    expect(linkAccountIdentity).toHaveBeenCalledWith(expect.objectContaining({
      providerAvatarUrl: "https://cdn.discordapp.com/avatars/124/base-avatar.png?size=256",
      providerAvatarDecorationUrl: null,
    }));
  });

  it("descarta un asset de decoración con caracteres no permitidos", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerDiscordOAuthRoutes(app);
    const res = responseDouble();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input: URL | RequestInfo) => {
      if (String(input).endsWith("/oauth2/token")) return new Response(JSON.stringify({ access_token: "discord-access", token_type: "Bearer" }), { status: 200 });
      return new Response(JSON.stringify({ id: "125", username: "AssetNoSeguro", avatar: "base-avatar", avatar_decoration_data: { asset: "../outside" } }), { status: 200 });
    });

    await routes.get("/api/auth/discord/callback")!({
      query: { code: "one-time-code", state: "expected-state" },
      headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: "__Host-discord_oauth_state=expected-state" },
      protocol: "https",
    }, res);

    expect(linkAccountIdentity).toHaveBeenCalledWith(expect.objectContaining({ providerAvatarDecorationUrl: null }));
  });
});

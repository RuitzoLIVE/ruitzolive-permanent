import { beforeEach, describe, expect, it, vi } from "vitest";

const { upsertUser, createSessionToken } = vi.hoisted(() => ({
  upsertUser: vi.fn(),
  createSessionToken: vi.fn(),
}));

vi.mock("./db", () => ({ upsertUser }));
vi.mock("./_core/sdk", () => ({ sdk: { createSessionToken } }));

import { registerXOAuthRoutes } from "./_core/xOAuth";

type Handler = (req: any, res: any) => Promise<unknown> | unknown;

function captureRoutes() {
  const routes = new Map<string, Handler>();
  const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
  registerXOAuthRoutes(app);
  return routes;
}

function responseDouble() {
  return {
    statusCode: 200,
    redirectLocation: undefined as string | undefined,
    cookies: new Map<string, { value: string; options: unknown }>(),
    sessionCookie: undefined as unknown,
    body: undefined as unknown,
    cookie(name: string, value: string, options: unknown) { this.cookies.set(name, { value, options }); return this; },
    clearCookie() { return this; },
    redirect(status: number, location: string) { this.statusCode = status; this.redirectLocation = location; return this; },
    status(status: number) { this.statusCode = status; return this; },
    send(body: unknown) { this.body = body; return this; },
  };
}

describe("X OAuth routes", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    upsertUser.mockReset();
    createSessionToken.mockReset().mockResolvedValue("x-session-token");
  });

  it("creates state and PKCE cookies and sends the correct authorization parameters", async () => {
    const res = responseDouble();
    await captureRoutes().get("/api/auth/x/start")!({ protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, res);

    expect(res.statusCode).toBe(302);
    expect(res.cookies.get("__Host-x_oauth_state")?.value).toBeTruthy();
    expect(res.cookies.get("__Host-x_oauth_verifier")?.value).toBeTruthy();
    const location = new URL(res.redirectLocation!);
    expect(location.hostname).toBe("twitter.com");
    expect(location.searchParams.get("state")).toBe(res.cookies.get("__Host-x_oauth_state")?.value);
    expect(location.searchParams.get("code_challenge")).toBeTruthy();
    expect(location.searchParams.get("code_challenge_method")).toBe("S256");
    expect(location.searchParams.get("scope")).toContain("users.read");
  });

  it("returns to /login when X access is cancelled", async () => {
    const res = responseDouble();
    await captureRoutes().get("/api/auth/x/callback")!({ query: { error: "access_denied" }, headers: {}, protocol: "https" }, res);
    expect(res.redirectLocation).toBe("/login?authError=x_access_denied");
  });

  it("rejects a callback without matching state and PKCE verifier cookies", async () => {
    const res = responseDouble();
    await captureRoutes().get("/api/auth/x/callback")!({ query: { code: "fake", state: "fake" }, headers: {}, protocol: "https" }, res);
    expect(res.statusCode).toBe(403);
    expect(res.body).toContain("verificación de seguridad");
  });

  it("exchanges the code, loads the X identity, upserts the account and emits the shared session", async () => {
    const routes = captureRoutes();
    const startResponse = responseDouble();
    await routes.get("/api/auth/x/start")!({ protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, startResponse);
    const state = startResponse.cookies.get("__Host-x_oauth_state")!.value;
    const verifier = startResponse.cookies.get("__Host-x_oauth_verifier")!.value;
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input: URL | RequestInfo) => {
      const url = String(input);
      if (url.endsWith("/oauth2/token")) return new Response(JSON.stringify({ access_token: "x-access", token_type: "Bearer" }), { status: 200 });
      return new Response(JSON.stringify({ data: { id: "987", name: "RuitzoLIVE", username: "RuitzoLIVE", confirmed_email: "user@example.com" } }), { status: 200 });
    });
    const res = responseDouble();

    await routes.get("/api/auth/x/callback")!({
      query: { code: "one-time-code", state },
      headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: `__Host-x_oauth_state=${state}; __Host-x_oauth_verifier=${verifier}` },
      protocol: "https",
    }, res);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(upsertUser).toHaveBeenCalledWith(expect.objectContaining({ openId: "x:987", name: "RuitzoLIVE", email: "user@example.com", loginMethod: "x" }));
    expect(createSessionToken).toHaveBeenCalledWith("x:987", expect.objectContaining({ expiresInMs: expect.any(Number) }));
    expect(res.redirectLocation).toBe("/login?auth=x");
  });
});

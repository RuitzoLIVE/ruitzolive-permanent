import { beforeEach, describe, expect, it, vi } from "vitest";

const { upsertUser, createSessionToken, getIdentityByProviderAccount, getPublicCanonicalOpenId, linkAccountIdentity, getUserByOpenId, authenticateRequest } = vi.hoisted(() => ({
  upsertUser: vi.fn(),
  createSessionToken: vi.fn(),
  getIdentityByProviderAccount: vi.fn(),
  getPublicCanonicalOpenId: vi.fn(),
  linkAccountIdentity: vi.fn(),
  getUserByOpenId: vi.fn(),
  authenticateRequest: vi.fn(),
}));

vi.mock("./db", () => ({ upsertUser, getIdentityByProviderAccount, getPublicCanonicalOpenId, linkAccountIdentity, getUserByOpenId }));
vi.mock("./_core/sdk", () => ({ sdk: { createSessionToken, authenticateRequest } }));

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
    getIdentityByProviderAccount.mockReset().mockResolvedValue(undefined);
    getPublicCanonicalOpenId.mockReset().mockResolvedValue(undefined);
    linkAccountIdentity.mockReset().mockResolvedValue(undefined);
    getUserByOpenId.mockReset().mockResolvedValue(undefined);
    authenticateRequest.mockReset().mockResolvedValue(null);
    createSessionToken.mockReset().mockResolvedValue("x-session-token");
  });

  it("creates state and PKCE cookies and sends the correct authorization parameters", async () => {
    const res = responseDouble();
    await captureRoutes().get("/api/auth/x/start")!({ protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, res);

    expect(res.statusCode).toBe(302);
    expect(res.cookies.get("__Host-x_oauth_state")?.value).toBeTruthy();
    expect(res.cookies.get("__Host-x_oauth_verifier")?.value).toBeTruthy();
    const location = new URL(res.redirectLocation!);
    expect(location.hostname).toBe("x.com");
    expect(location.searchParams.get("state")).toBe(res.cookies.get("__Host-x_oauth_state")?.value);
    expect(location.searchParams.get("code_challenge")).toBeTruthy();
    expect(location.searchParams.get("code_challenge_method")).toBe("S256");
    expect(location.searchParams.get("scope")).toContain("users.read");
    expect(location.searchParams.get("scope")).toContain("tweet.read");
    expect(location.searchParams.get("scope")).not.toContain("users.email");
  });

  it("returns to /login when X access is cancelled", async () => {
    const res = responseDouble();
    await captureRoutes().get("/api/auth/x/callback")!({ query: { error: "access_denied" }, headers: {}, protocol: "https" }, res);
    expect(res.redirectLocation).toBe("/login?authError=x_access_denied");
  });

  it("returns to the account when X linking is cancelled", async () => {
    const res = responseDouble();
    await captureRoutes().get("/api/auth/x/callback")!({ query: { error: "access_denied" }, headers: { cookie: "__Host-x_oauth_intent=link" }, protocol: "https" }, res);
    expect(res.redirectLocation).toBe("/cuenta?authError=x_access_denied");
  });

  it("rejects a callback without matching state and PKCE verifier cookies", async () => {
    const res = responseDouble();
    await captureRoutes().get("/api/auth/x/callback")!({ query: { code: "fake", state: "fake" }, headers: {}, protocol: "https" }, res);
    expect(res.statusCode).toBe(403);
    expect(res.body).toContain("verificación de seguridad");
  });

  it("requires an active session to start linking X", async () => {
    const res = responseDouble();
    await captureRoutes().get("/api/auth/x/start")!({ query: { mode: "link" }, protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, res);
    expect(res.redirectLocation).toBe("/login?authError=x_link_requires_session");
  });

  it("treats a rejected optional session check as no session", async () => {
    authenticateRequest.mockRejectedValue(new Error("Invalid session cookie"));
    const res = responseDouble();
    await captureRoutes().get("/api/auth/x/start")!({ query: { mode: "link" }, protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, res);
    expect(res.redirectLocation).toBe("/login?authError=x_link_requires_session");
  });

  it("does not allow the private Manus session to start public X linking", async () => {
    authenticateRequest.mockResolvedValue({ openId: "manus:owner", name: "Owner", loginMethod: "manus" });
    getUserByOpenId.mockResolvedValue({ openId: "manus:owner", loginMethod: "manus" });
    const res = responseDouble();
    await captureRoutes().get("/api/auth/x/start")!({ query: { mode: "link" }, protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, res);
    expect(res.redirectLocation).toBe("/cuenta?authError=x_link_requires_public_session");
  });

  it("links X to the active Google or Discord profile and returns to the account page", async () => {
    authenticateRequest.mockResolvedValue({ openId: "google:existing", name: "Existing user" });
    const routes = captureRoutes();
    const startResponse = responseDouble();
    await routes.get("/api/auth/x/start")!({ query: { mode: "link" }, protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, startResponse);
    const state = startResponse.cookies.get("__Host-x_oauth_state")!.value;
    const verifier = startResponse.cookies.get("__Host-x_oauth_verifier")!.value;
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input: URL | RequestInfo) => {
      if (String(input).endsWith("/oauth2/token")) return new Response(JSON.stringify({ access_token: "x-access", token_type: "Bearer" }), { status: 200 });
      return new Response(JSON.stringify({ data: { id: "linked-123", name: "Ruitzo", username: "RuitzoLIVE", confirmed_email: "user@example.com" } }), { status: 200 });
    });
    const res = responseDouble();
    await routes.get("/api/auth/x/callback")!({ query: { code: "one-time-code", state }, headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: `__Host-x_oauth_state=${state}; __Host-x_oauth_verifier=${verifier}; __Host-x_oauth_intent=link; session=active` }, protocol: "https" }, res);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(linkAccountIdentity).toHaveBeenCalledWith(expect.objectContaining({ userOpenId: "google:existing", provider: "x", providerAccountId: "linked-123" }));
    expect(res.redirectLocation).toBe("/cuenta?linked=x");
  });

  it("keeps an X identity conflict inside the active account flow", async () => {
    authenticateRequest.mockResolvedValue({ openId: "google:existing", name: "Existing user" });
    getIdentityByProviderAccount.mockResolvedValue({ userOpenId: "discord:other", provider: "x", providerAccountId: "already-used" });
    const routes = captureRoutes();
    const startResponse = responseDouble();
    await routes.get("/api/auth/x/start")!({ query: { mode: "link" }, protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, startResponse);
    const state = startResponse.cookies.get("__Host-x_oauth_state")!.value;
    const verifier = startResponse.cookies.get("__Host-x_oauth_verifier")!.value;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input: URL | RequestInfo) => {
      if (String(input).endsWith("/oauth2/token")) return new Response(JSON.stringify({ access_token: "x-access", token_type: "Bearer" }), { status: 200 });
      return new Response(JSON.stringify({ data: { id: "already-used", name: "Other", username: "other" } }), { status: 200 });
    });
    const res = responseDouble();
    await routes.get("/api/auth/x/callback")!({ query: { code: "one-time-code", state }, headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: `__Host-x_oauth_state=${state}; __Host-x_oauth_verifier=${verifier}; __Host-x_oauth_intent=link` }, protocol: "https" }, res);
    expect(res.redirectLocation).toBe("/cuenta?authError=x_already_linked");
    expect(linkAccountIdentity).not.toHaveBeenCalled();
  });

  it("keeps X linking callback failures inside the active account flow", async () => {
    authenticateRequest.mockResolvedValue({ openId: "google:existing", name: "Existing user" });
    const routes = captureRoutes();
    const startResponse = responseDouble();
    await routes.get("/api/auth/x/start")!({ query: { mode: "link" }, protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, startResponse);
    const state = startResponse.cookies.get("__Host-x_oauth_state")!.value;
    const verifier = startResponse.cookies.get("__Host-x_oauth_verifier")!.value;
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 500 }));
    const res = responseDouble();
    await routes.get("/api/auth/x/callback")!({ query: { code: "one-time-code", state }, headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: `__Host-x_oauth_state=${state}; __Host-x_oauth_verifier=${verifier}; __Host-x_oauth_intent=link` }, protocol: "https" }, res);
    expect(res.redirectLocation).toBe("/cuenta?authError=x_callback_token_exchange");
  });

  it("retries token exchange with client_id when X rejects confidential-client authentication", async () => {
    const routes = captureRoutes();
    const startResponse = responseDouble();
    await routes.get("/api/auth/x/start")!({ protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, startResponse);
    const state = startResponse.cookies.get("__Host-x_oauth_state")!.value;
    const verifier = startResponse.cookies.get("__Host-x_oauth_verifier")!.value;
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input: URL | RequestInfo, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/oauth2/token")) {
        const body = String(init?.body ?? "");
        if (!body.includes("client_id=")) return new Response(JSON.stringify({ error: "invalid_client" }), { status: 401 });
        return new Response(JSON.stringify({ access_token: "x-public-access", token_type: "Bearer" }), { status: 200 });
      }
      return new Response(JSON.stringify({ data: { id: "public-123", name: "Public X", username: "public_x" } }), { status: 200 });
    });
    const res = responseDouble();
    await routes.get("/api/auth/x/callback")!({ query: { code: "one-time-code", state }, headers: { host: "ruitzolive-3udqnblu.manus.space", cookie: `__Host-x_oauth_state=${state}; __Host-x_oauth_verifier=${verifier}` }, protocol: "https" }, res);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(String(fetchMock.mock.calls[1]?.[1]?.body)).toContain("client_id=");
    expect(res.redirectLocation).toBe("/cuenta");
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
    expect(String(fetchMock.mock.calls[1]?.[0])).toBe("https://api.x.com/2/users/me?user.fields=profile_image_url");
    expect((fetchMock.mock.calls[1]?.[1] as RequestInit).headers).toEqual({ Authorization: "Bearer x-access" });
    expect(upsertUser).toHaveBeenCalledWith(expect.objectContaining({ openId: "x:987", name: "RuitzoLIVE", email: "user@example.com", loginMethod: "x" }));
    expect(createSessionToken).toHaveBeenCalledWith("x:987", expect.objectContaining({ expiresInMs: expect.any(Number) }));
    expect(res.redirectLocation).toBe("/cuenta");
  });
});

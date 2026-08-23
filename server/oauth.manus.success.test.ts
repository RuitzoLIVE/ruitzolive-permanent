import { beforeEach, describe, expect, it, vi } from "vitest";
import { encodeOAuthState, OAUTH_STATE_COOKIE } from "@shared/const";

const mocks = vi.hoisted(() => ({
  exchangeCodeForToken: vi.fn(),
  getUserInfo: vi.fn(),
  createSessionToken: vi.fn(),
  upsertUser: vi.fn(),
}));

vi.mock("./_core/sdk", () => ({ sdk: mocks }));
vi.mock("./db", () => ({ upsertUser: mocks.upsertUser }));

import { isAuthorizedManusOwner, registerOAuthRoutes } from "./_core/oauth";

type Handler = (req: any, res: any) => unknown;

function captureCallback() {
  const routes = new Map<string, Handler>();
  const app = {
    get(path: string, handler: Handler) {
      routes.set(path, handler);
    },
  } as any;
  registerOAuthRoutes(app);
  return routes.get("/api/oauth/callback")!;
}

function responseDouble() {
  return {
    cookies: new Map<string, unknown>(),
    cleared: [],
    statusCode: 200,
    body: undefined as unknown,
    redirectLocation: undefined as string | undefined,
    cookie(name: string, value: unknown, options: unknown) {
      this.cookies.set(name, { value, options });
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
    json(body: unknown) {
      this.body = body;
      return this;
    },
  };
}

describe("Manus OAuth callback success", () => {
  it("authorizes only the configured owner in production", () => {
    expect(isAuthorizedManusOwner("owner-open-id", { isProduction: true, ownerOpenId: "owner-open-id" })).toBe(true);
    expect(isAuthorizedManusOwner("another-open-id", { isProduction: true, ownerOpenId: "owner-open-id" })).toBe(false);
    expect(isAuthorizedManusOwner("another-open-id", { isProduction: true, ownerOpenId: "" })).toBe(false);
  });

  it("keeps Manus available to local callback tests without weakening production policy", () => {
    expect(isAuthorizedManusOwner("local-test-open-id", { isProduction: false, ownerOpenId: "" })).toBe(true);
  });
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.exchangeCodeForToken.mockResolvedValue({ accessToken: "access-token" });
    mocks.getUserInfo.mockResolvedValue({
      openId: "manus-user-123",
      name: "Ruitzo",
      email: "user@example.com",
      loginMethod: "manus",
    });
    mocks.createSessionToken.mockResolvedValue("session-token");
    mocks.upsertUser.mockResolvedValue(undefined);
  });

  it("creates the session and redirects to /cuenta", async () => {
    const callback = captureCallback();
    const res = responseDouble();
    const state = encodeOAuthState({
      redirectUri: "https://ruitzolive-3udqnblu.manus.space/api/oauth/callback",
      nonce: "nonce-123",
    });

    await callback(
      {
        query: { code: "fresh-code", state },
        headers: { cookie: `${OAUTH_STATE_COOKIE}=nonce-123` },
        protocol: "https",
      },
      res,
    );

    expect(mocks.exchangeCodeForToken).toHaveBeenCalledWith("fresh-code", state);
    expect(mocks.getUserInfo).toHaveBeenCalledWith("access-token");
    expect(mocks.upsertUser).toHaveBeenCalledWith(
      expect.objectContaining({ openId: "manus-user-123", loginMethod: "manus" }),
    );
    expect(mocks.createSessionToken).toHaveBeenCalledWith(
      "manus-user-123",
      expect.objectContaining({ name: "Ruitzo" }),
    );
    expect(res.cookies.get("app_session_id")).toEqual(
      expect.objectContaining({ value: "session-token" }),
    );
    expect(res.redirectLocation).toBe("/cuenta");
  });

  it("persists Manus even when the provider response contains another alias", async () => {
    mocks.getUserInfo.mockResolvedValueOnce({
      openId: "manus-user-456",
      name: "Ruitzo",
      loginMethod: "google",
      platform: "REGISTERED_PLATFORM_GOOGLE",
    });
    const callback = captureCallback();
    const res = responseDouble();
    const state = encodeOAuthState({
      redirectUri: "https://ruitzolive-3udqnblu.manus.space/api/oauth/callback",
      nonce: "nonce-provider",
    });

    await callback(
      {
        query: { code: "fresh-code", state },
        headers: { cookie: `${OAUTH_STATE_COOKIE}=nonce-provider` },
        protocol: "https",
      },
      res,
    );

    expect(mocks.upsertUser).toHaveBeenCalledWith(
      expect.objectContaining({ openId: "manus-user-456", loginMethod: "manus" }),
    );
    expect(res.redirectLocation).toBe("/cuenta");
  });

  it("labels callback failures as Manus errors", async () => {
    mocks.exchangeCodeForToken.mockRejectedValueOnce(new Error("token exchange failed"));
    const callback = captureCallback();
    const res = responseDouble();
    const state = encodeOAuthState({
      redirectUri: "https://ruitzolive-3udqnblu.manus.space/api/oauth/callback",
      nonce: "nonce-error",
    });

    await callback(
      {
        query: { code: "fresh-code", state },
        headers: { cookie: `${OAUTH_STATE_COOKIE}=nonce-error` },
        protocol: "https",
      },
      res,
    );

    expect(res.statusCode).toBe(302);
    expect(res.redirectLocation).toBe("/login?authError=manus_oauth_callback_failed");
  });
});

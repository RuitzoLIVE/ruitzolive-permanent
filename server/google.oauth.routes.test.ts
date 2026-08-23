import { describe, expect, it } from "vitest";
import { assertGoogleNonce, registerGoogleOAuthRoutes } from "./_core/googleOAuth";
import { registerOAuthRoutes } from "./_core/oauth";

type Handler = (req: any, res: any) => unknown;

function captureRoutes() {
  const routes = new Map<string, Handler>();
  const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
  registerGoogleOAuthRoutes(app);
  return routes;
}

function responseDouble() {
  const response: any = {
    cookies: new Map<string, unknown>(),
    cleared: [],
    statusCode: 200,
    body: undefined,
    redirectLocation: undefined,
    cookie(name: string, value: unknown) { this.cookies.set(name, value); return this; },
    clearCookie(name: string) { this.cleared.push(name); return this; },
    redirect(status: number, location: string) { this.statusCode = status; this.redirectLocation = location; return this; },
    status(status: number) { this.statusCode = status; return this; },
    send(body: unknown) { this.body = body; return this; },
    json(body: unknown) { this.body = body; return this; },
  };
  return response;
}

describe("Google OAuth routes", () => {
  it("creates a state and nonce cookie and sends both to Google", async () => {
    const start = captureRoutes().get("/api/auth/google/start")!;
    const res = responseDouble();
    await start({ protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, res);

    expect(res.statusCode).toBe(302);
    expect(res.cookies.get("__Host-google_oauth_state")).toBeTruthy();
    expect(res.cookies.get("__Host-google_oauth_nonce")).toBeTruthy();
    const location = new URL(res.redirectLocation);
    expect(location.hostname).toBe("accounts.google.com");
    expect(location.searchParams.get("state")).toBeTruthy();
    expect(location.searchParams.get("nonce")).toBeTruthy();
    expect(location.searchParams.get("nonce")).toBe(res.cookies.get("__Host-google_oauth_nonce"));
  });

  it("returns the visitor to Home when Google access is cancelled", async () => {
    const callback = captureRoutes().get("/api/auth/google/callback")!;
    const res = responseDouble();
    await callback({ query: { error: "access_denied" }, headers: {}, protocol: "https" }, res);
    expect(res.redirectLocation).toBe("/?authError=google_access_denied");
  });

  it("rejects an OIDC id_token nonce mismatch", () => {
    expect(() => assertGoogleNonce({ nonce: "different" }, "expected")).toThrow("nonce mismatch");
    expect(() => assertGoogleNonce({ nonce: "expected" }, "expected")).not.toThrow();
  });

  it("keeps the Manus OAuth callback registered", () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerOAuthRoutes(app);
    expect(routes.has("/api/oauth/callback")).toBe(true);
    expect(routes.has("/api/auth/google/callback")).toBe(true);
  });

  it("keeps Manus callback CSRF protection working", async () => {
    const routes = new Map<string, Handler>();
    const app = { get(path: string, handler: Handler) { routes.set(path, handler); } } as any;
    registerOAuthRoutes(app);
    const res = responseDouble();
    await routes.get("/api/oauth/callback")!({ query: { code: "fake", state: "fake" }, headers: {}, protocol: "https" }, res);
    expect(res.statusCode).toBe(403);
    expect(res.body).toEqual({ error: "invalid oauth state" });
  });

  it("returns to the account when Google linking is cancelled", async () => {
    const callback = captureRoutes().get("/api/auth/google/callback")!;
    const res = responseDouble();
    await callback({ query: { error: "access_denied" }, headers: { cookie: "__Host-google_oauth_intent=link" }, protocol: "https" }, res);
    expect(res.redirectLocation).toBe("/cuenta?authError=google_access_denied");
  });

  it("rejects a callback without matching state and nonce cookies", async () => {
    const callback = captureRoutes().get("/api/auth/google/callback")!;
    const res = responseDouble();
    await callback({ query: { code: "fake", state: "fake" }, headers: {}, protocol: "https" }, res);
    expect(res.statusCode).toBe(403);
    expect(res.body).toContain("verificación de seguridad");
  });
});

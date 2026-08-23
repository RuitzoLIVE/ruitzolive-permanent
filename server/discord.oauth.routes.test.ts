import { describe, expect, it } from "vitest";
import { registerDiscordOAuthRoutes } from "./_core/discordOAuth";

type Handler = (req: any, res: any) => unknown;

function routes() {
  const map = new Map<string, Handler>();
  const app = { get(path: string, handler: Handler) { map.set(path, handler); } } as any;
  registerDiscordOAuthRoutes(app);
  return map;
}

function responseDouble() {
  return {
    cookies: new Map<string, unknown>(),
    statusCode: 200,
    body: undefined as unknown,
    redirectLocation: undefined as string | undefined,
    cookie(name: string, value: unknown) { this.cookies.set(name, value); return this; },
    clearCookie() { return this; },
    redirect(status: number, location: string) { this.statusCode = status; this.redirectLocation = location; return this; },
    status(status: number) { this.statusCode = status; return this; },
    send(body: unknown) { this.body = body; return this; },
  };
}

describe("Discord OAuth routes", () => {
  it("creates a state cookie and requests only identify/email", async () => {
    const res = responseDouble();
    await routes().get("/api/auth/discord/start")!({ protocol: "https", headers: { host: "ruitzolive-3udqnblu.manus.space" } }, res);
    expect(res.statusCode).toBe(302);
    const state = res.cookies.get("__Host-discord_oauth_state");
    expect(state).toBeTruthy();
    const location = new URL(res.redirectLocation!);
    expect(location.hostname).toBe("discord.com");
    expect(location.searchParams.get("state")).toBe(state);
    expect(location.searchParams.get("scope")).toBe("identify email");
  });

  it("returns to Home when Discord access is cancelled", async () => {
    const res = responseDouble();
    await routes().get("/api/auth/discord/callback")!({ query: { error: "access_denied" }, headers: {}, protocol: "https" }, res);
    expect(res.redirectLocation).toBe("/?authError=discord_access_denied");
  });

  it("returns to the account when Discord linking is cancelled", async () => {
    const res = responseDouble();
    await routes().get("/api/auth/discord/callback")!({ query: { error: "access_denied" }, headers: { cookie: "__Host-discord_oauth_intent=link" }, protocol: "https" }, res);
    expect(res.redirectLocation).toBe("/cuenta?authError=discord_access_denied");
  });

  it("rejects a callback with a missing or mismatched state cookie", async () => {
    const res = responseDouble();
    await routes().get("/api/auth/discord/callback")!({ query: { code: "fake", state: "fake" }, headers: {}, protocol: "https" }, res);
    expect(res.statusCode).toBe(403);
    expect(res.body).toContain("verificación de seguridad");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { decodeJwt, SignJWT } from "jose";
import { COOKIE_NAME, SESSION_MAX_AGE_MS } from "../shared/const";
import * as db from "./db";
import { LegacySessionError, sdk } from "./_core/sdk";
import { ENV } from "./_core/env";

describe("local session hardening", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("issues short-lived JWTs with an auditable jti and issuer claims", async () => {
    const createSession = vi.spyOn(db, "createAuthSession").mockResolvedValue();
    const token = await sdk.createSessionToken("google:security-test", { name: "Security Test" });
    const payload = decodeJwt(token);

    expect(payload.openId).toBe("google:security-test");
    expect(payload.jti).toEqual(expect.any(String));
    expect(payload.iss).toBe(ENV.appId);
    expect(payload.aud).toBe(ENV.appId);
    expect(payload.exp).toBeDefined();
    expect(payload.iat).toBeDefined();
    expect((payload.exp! - payload.iat!) * 1000).toBeLessThanOrEqual(SESSION_MAX_AGE_MS);
    expect((payload.exp! - payload.iat!) * 1000).toBeGreaterThan(0);
    expect(createSession).toHaveBeenCalledWith(expect.objectContaining({
      jti: payload.jti,
      userOpenId: "google:security-test",
      expiresAt: expect.any(Date),
    }));
  });

  it("rejects a correctly signed JWT when its server-side session is revoked", async () => {
    vi.spyOn(db, "createAuthSession").mockResolvedValue();
    vi.spyOn(db, "isAuthSessionActive").mockResolvedValue(false);
    const token = await sdk.createSessionToken("google:revoked", { name: "Revoked User" });

    await expect(sdk.verifySession(token)).resolves.toBeNull();
  });

  it("classifies correctly signed legacy JWTs without iss for migration", async () => {
    const secret = new TextEncoder().encode(ENV.cookieSecret);
    const legacyToken = await new SignJWT({
      openId: "google:legacy-user",
      appId: ENV.appId,
      name: "Legacy User",
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setAudience(ENV.appId)
      .setExpirationTime("1h")
      .sign(secret);

    await expect(sdk.verifySession(legacyToken)).rejects.toBeInstanceOf(
      LegacySessionError
    );
  });

  it("clears the legacy cookie and signals the client during request authentication", async () => {
    const secret = new TextEncoder().encode(ENV.cookieSecret);
    const legacyToken = await new SignJWT({
      openId: "google:legacy-request",
      appId: ENV.appId,
      name: "Legacy Request",
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setAudience(ENV.appId)
      .setExpirationTime("1h")
      .sign(secret);

    const clearedCookies: Array<{ name: string; options: Record<string, unknown> }> = [];
    const headers = new Map<string, string>();
    const req = {
      protocol: "https",
      headers: { cookie: `${COOKIE_NAME}=${legacyToken}` },
    } as any;
    const res = {
      clearCookie(name: string, options: Record<string, unknown>) {
        clearedCookies.push({ name, options });
      },
      setHeader(name: string, value: string) {
        headers.set(name, value);
      },
    } as any;

    await expect(sdk.authenticateRequest(req, res)).rejects.toMatchObject({
      statusCode: 403,
      message: "Legacy session requires reauthentication",
    });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]).toMatchObject({
      name: COOKIE_NAME,
      options: { maxAge: -1, path: "/", secure: true },
    });
    expect(headers.get("X-Session-Migration")).toBe("clear-client-session");
  });
});

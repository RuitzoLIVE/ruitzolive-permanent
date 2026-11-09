import { beforeEach, describe, expect, it, vi } from "vitest";
import { decodeJwt } from "jose";
import { SESSION_MAX_AGE_MS } from "../shared/const";
import * as db from "./db";
import { sdk } from "./_core/sdk";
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
});

import type { Request } from "express";
import { describe, expect, it } from "vitest";
import { getTrustedOrigin, isTrustedOAuthCallbackUrl, oauthCallbackUrl, safeRedirect } from "./_core/redirects";

function request(headers: Record<string, string>, protocol = "https") {
  return { protocol, headers } as unknown as Request;
}

describe("safeRedirect", () => {
  it("accepts internal paths with query strings and fragments", () => {
    expect(safeRedirect("/cuenta?linked=google#social")).toBe("/cuenta?linked=google#social");
  });

  it("rejects external, scheme-relative and ambiguous destinations", () => {
    expect(safeRedirect("https://evil.example/phishing")).toBe("/");
    expect(safeRedirect("//evil.example/phishing")).toBe("/");
    expect(safeRedirect("javascript:alert(1)")).toBe("/");
    expect(safeRedirect("/\\/evil.example")).toBe("/");
    expect(safeRedirect("/\nhttps://evil.example")).toBe("/");
  });

  it("uses the caller-provided fallback for invalid values", () => {
    expect(safeRedirect(undefined, "/login")).toBe("/login");
  });
});

describe("OAuth callback origins", () => {
  const production = { isProduction: true, publicAppUrl: "https://ruitzolive-3udqnblu.manus.space" };
  const development = { isProduction: false, publicAppUrl: "https://ruitzolive-3udqnblu.manus.space" };

  it("uses a trusted production forwarded origin", () => {
    const req = request({ "x-forwarded-host": "ruitzolive-3udqnblu.manus.space", "x-forwarded-proto": "https" });
    expect(getTrustedOrigin(req, production)).toBe("https://ruitzolive-3udqnblu.manus.space");
    expect(oauthCallbackUrl(req, "/api/auth/kick/callback", production)).toBe("https://ruitzolive-3udqnblu.manus.space/api/auth/kick/callback");
  });

  it("falls back to the configured origin when forwarded headers are untrusted", () => {
    const req = request({ "x-forwarded-host": "evil.example", "x-forwarded-proto": "https" });
    expect(getTrustedOrigin(req, production)).toBe("https://ruitzolive-3udqnblu.manus.space");
  });

  it("allows local development origins only outside production", () => {
    const req = request({ host: "localhost:3000" }, "http");
    expect(getTrustedOrigin(req, development)).toBe("http://localhost:3000");
    expect(getTrustedOrigin(req, production)).toBe("https://ruitzolive-3udqnblu.manus.space");
  });

  it("accepts only the exact trusted callback path", () => {
    expect(isTrustedOAuthCallbackUrl("https://ruitzolive-3udqnblu.manus.space/api/auth/discord/callback", "/api/auth/discord/callback", production)).toBe(true);
    expect(isTrustedOAuthCallbackUrl("https://evil.example/api/auth/discord/callback", "/api/auth/discord/callback", production)).toBe(false);
    expect(isTrustedOAuthCallbackUrl("https://ruitzolive-3udqnblu.manus.space/api/auth/discord/callback?next=https://evil.example", "/api/auth/discord/callback", production)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { getAuthNoticeProvider, getProviderLoginHref } from "./Login";

describe("Login Auth0 feedback", () => {
  it("routes Spotify and X through the Auth0 login endpoint", () => {
    expect(getProviderLoginHref("spotify")).toBe("/api/auth/auth0/start");
    expect(getProviderLoginHref("x")).toBe("/api/auth/auth0/start");
  });

  it("keeps direct routes for providers not migrated to Auth0", () => {
    expect(getProviderLoginHref("google")).toBe("/api/auth/google/start");
    expect(getProviderLoginHref("kick")).toBe("/api/auth/kick/start");
  });

  it("classifies Auth0 callback failures without exposing provider details", () => {
    expect(getAuthNoticeProvider("auth0_callback_failed")).toBe("Auth0");
  });
});

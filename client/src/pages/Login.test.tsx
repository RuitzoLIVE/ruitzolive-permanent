import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import Login, { getAuthNoticeProvider } from "./Login";

vi.mock("@/components/SiteFooter", () => ({
  default: () => <footer data-testid="site-footer" />,
}));

describe("Login page", () => {
  it("renders the remaining public session methods and both legal links", () => {
    const html = renderToStaticMarkup(<Login />);

    expect(html).not.toContain(">Manus<");
    expect(html).toContain("Google");
    expect(html).toContain("Discord");
    expect(html).toContain("Twitch");
    expect(html).toContain(">X<");
    expect(html).toContain("Spotify");
    expect(html).toContain('href="/terminos-de-servicio"');
    expect(html).toContain('href="/politica-de-privacidad"');
  });

  it("labels each namespaced auth error with its own provider", () => {
    expect(getAuthNoticeProvider("manus_oauth_callback_failed")).toBe("Manus");
    expect(getAuthNoticeProvider("google_callback")).toBe("Google");
    expect(getAuthNoticeProvider("discord_callback")).toBe("Discord");
    expect(getAuthNoticeProvider("twitch_callback")).toBe("Twitch");
    expect(getAuthNoticeProvider("x_callback")).toBe("X");
    expect(getAuthNoticeProvider("spotify_callback")).toBe("Spotify");
  });

  it("never falls back to Google for an unrecognized auth error", () => {
    expect(getAuthNoticeProvider("oauth_callback_failed")).toBe("proveedor seleccionado");
    expect(getAuthNoticeProvider("callback_failed")).not.toBe("Google");
  });

  it("keeps the login page independent from the home header OAuth buttons", () => {
    const html = renderToStaticMarkup(<Login />);

    expect(html).toContain('href="/"');
    expect(html).toContain('aria-label="Métodos públicos de inicio de sesión"');
    expect(html).toContain('href="/api/auth/google/start"');
    expect(html).toContain('href="/api/auth/discord/start"');
    expect(html).toContain('href="/api/auth/twitch/start"');
    expect(html).toContain('href="/api/auth/x/start"');
    expect(html).toContain('href="/api/auth/spotify/start?mode=login"');
  });

  it("identifies Google and Twitch for their dedicated brand hover styles", () => {
    const html = renderToStaticMarkup(<Login />);

    expect(html).toContain("login-method--google");
    expect(html).toContain("login-method--twitch");
    expect(html).toContain("login-method--discord");
    expect(html).toContain("login-method--x");
    expect(html).toContain("login-method--spotify");
  });

  it("renders one official SVG brand icon per public provider", () => {
    const html = renderToStaticMarkup(<Login />);
    expect((html.match(/class="official-brand-icon login-method__icon"/g) ?? [])).toHaveLength(6);
    expect(html).not.toContain("favicon");
  });
});

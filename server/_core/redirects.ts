import type { Request } from "express";

const DEFAULT_PUBLIC_ORIGIN = "https://ruitzolive-3udqnblu.manus.space";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export type RedirectSecurityConfig = {
  isProduction: boolean;
  publicAppUrl?: string;
};

function firstForwardedValue(value: string | string[] | undefined) {
  return String(value ?? "").split(",")[0].trim();
}

function parseOrigin(value: string | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return url;
  } catch {
    return null;
  }
}

function configuredOrigins(config: RedirectSecurityConfig) {
  const configured = parseOrigin(config.publicAppUrl) ?? parseOrigin(DEFAULT_PUBLIC_ORIGIN);
  return configured ? [configured] : [];
}

function isDevelopmentHost(hostname: string) {
  return LOCAL_HOSTS.has(hostname) || hostname.endsWith(".manus.computer") || hostname.endsWith(".manus.space");
}

function isAllowedOrigin(origin: URL, config: RedirectSecurityConfig) {
  if (origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) return false;
  if (config.isProduction && origin.protocol !== "https:") return false;
  if (configuredOrigins(config).some(allowed => allowed.protocol === origin.protocol && allowed.hostname === origin.hostname && (allowed.port || "") === (origin.port || ""))) return true;
  return !config.isProduction && isDevelopmentHost(origin.hostname);
}

/**
 * Accept only a same-origin application path. This is safe for user-provided
 * `returnTo`/`next` values and rejects external, scheme-relative and ambiguous
 * backslash destinations.
 */
export function safeRedirect(to: unknown, defaultRedirect = "/") {
  if (typeof to !== "string") return defaultRedirect;
  const value = to.trim();
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\") || /[\u0000-\u0020]/.test(value)) return defaultRedirect;
  return value;
}

export function getTrustedOrigin(req: Request, config: RedirectSecurityConfig): string {
  const forwardedHost = firstForwardedValue(req.headers["x-forwarded-host"] ?? req.headers.host);
  const forwardedProtocol = firstForwardedValue(req.headers["x-forwarded-proto"]) || req.protocol || "https";
  const candidate = parseOrigin(`${forwardedProtocol}://${forwardedHost}`);
  if (candidate && isAllowedOrigin(candidate, config)) return candidate.origin;
  return configuredOrigins(config)[0]?.origin ?? DEFAULT_PUBLIC_ORIGIN;
}

export function oauthCallbackUrl(req: Request, path: string, config: RedirectSecurityConfig): string {
  return `${getTrustedOrigin(req, config)}${path}`;
}

export function isTrustedOAuthCallbackUrl(value: unknown, path: string, config: RedirectSecurityConfig): boolean {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    const origin = new URL(`${url.origin}/`);
    return isAllowedOrigin(origin, config) && url.pathname === path && !url.search && !url.hash;
  } catch {
    return false;
  }
}

import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { createHash } from "node:crypto";
import type { User } from "../../drizzle/schema";
import * as db from "../db";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

type Auth0Profile = {
  sub?: unknown;
  name?: unknown;
  email?: unknown;
};

export type Auth0SocialProvider = "google" | "discord" | "twitch" | "kick" | "x" | "spotify";

/** Returns only the public provider category encoded by Auth0's subject. */
export function getAuth0SocialProvider(profile: Auth0Profile | null | undefined): Auth0SocialProvider | null {
  const subject = boundedString(profile?.sub, 255)?.toLowerCase();
  if (!subject) return null;
  if (subject.startsWith("google-oauth2|")) return "google";
  if (subject.startsWith("discord|")) return "discord";
  if (subject.startsWith("twitch|")) return "twitch";
  if (subject.startsWith("kick|")) return "kick";
  if (subject.startsWith("twitter|")) return "x";
  if (subject.startsWith("spotify|")) return "spotify";
  return null;
}

function boundedString(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized.length > 0 ? normalized.slice(0, maxLength) : null;
}

function auth0OpenId(subject: string): string {
  // Auth0 subjects can contain a provider prefix and may exceed the local
  // users.openId limit. A deterministic digest avoids storing the raw subject
  // while keeping the local identity stable across requests.
  return `auth0_${createHash("sha256").update(subject).digest("hex").slice(0, 58)}`;
}

async function syncAuth0User(profile: Auth0Profile): Promise<User | null> {
  const subject = boundedString(profile.sub, 255);
  if (!subject) return null;

  const openId = auth0OpenId(subject);
  await db.upsertUser({
    openId,
    name: boundedString(profile.name, 500),
    email: boundedString(profile.email, 320),
    loginMethod: "auth0",
    lastSignedIn: new Date(),
  });

  return (await db.getUserByOpenId(openId)) ?? null;
}

async function getAuth0User(req: CreateExpressContextOptions["req"]): Promise<User | null> {
  if (!req.oidc?.isAuthenticated()) return null;

  try {
    return await syncAuth0User(req.oidc.user ?? {});
  } catch (error) {
    console.error("[Auth0] Failed to sync local user", {
      error: error instanceof Error ? error.message : "unknown_error",
    });
    return null;
  }
}

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req, opts.res);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  // Auth0 is a migration fallback. Existing RuitzoLIVE sessions keep
  // priority; an Auth0 profile is synchronized only when no local session is
  // available, so the two identity systems are never merged by email alone.
  if (!user) {
    user = await getAuth0User(opts.req);
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}

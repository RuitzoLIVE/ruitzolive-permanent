import { and, asc, desc, eq, isNull, lt, or, sql } from "drizzle-orm";
import { createHash } from "node:crypto";
import { drizzle } from "drizzle-orm/mysql2";
import { AccountIdentity, InsertUser, accountIdentities, authSessions, communityComments, siteAutomationJobs, siteIncidents, siteNotificationDeliveries, siteVisitCounter, spotifyOAuthTokens, spotifyPublicPlaylistCache, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getSpotifyOAuthToken() {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(spotifyOAuthTokens).where(eq(spotifyOAuthTokens.id, 1)).limit(1);
  return rows[0];
}

export async function saveSpotifyOAuthToken(encryptedRefreshToken: string) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  await db.insert(spotifyOAuthTokens).values({ id: 1, encryptedRefreshToken }).onDuplicateKeyUpdate({ set: { encryptedRefreshToken, updatedAt: new Date() } });
}

export async function getSpotifyPublicPlaylistCache(profileId: string, offset: number, pageLimit: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(spotifyPublicPlaylistCache).where(and(
    eq(spotifyPublicPlaylistCache.profileId, profileId),
    eq(spotifyPublicPlaylistCache.offset, offset),
    eq(spotifyPublicPlaylistCache.pageLimit, pageLimit),
  )).limit(1);
  return rows[0];
}

export async function saveSpotifyPublicPlaylistCache(input: { profileId: string; offset: number; pageLimit: number; total: number; playlistsJson: string; fetchedAt: Date }) {
  const db = await getDb();
  if (!db) return false;
  await db.insert(spotifyPublicPlaylistCache).values(input).onDuplicateKeyUpdate({
    set: { total: input.total, playlistsJson: input.playlistsJson, fetchedAt: input.fetchedAt, updatedAt: new Date() },
  });
  return true;
}

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getCommunityComments(viewerOpenId?: string) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({
    id: communityComments.id,
    authorOpenId: communityComments.authorOpenId,
    parentId: communityComments.parentId,
    body: communityComments.body,
    createdAt: communityComments.createdAt,
    author: {
      displayName: users.displayName,
      nickname: users.nickname,
      name: users.name,
      avatarUrl: users.avatarUrl,
    },
  })
    .from(communityComments)
    .innerJoin(users, eq(users.openId, communityComments.authorOpenId))
    .orderBy(desc(communityComments.createdAt), desc(communityComments.id))
    .limit(100);
  return rows.map(({ authorOpenId, ...comment }) => ({ ...comment, isOwner: Boolean(viewerOpenId && authorOpenId === viewerOpenId) }));
}

export async function createCommunityComment(authorOpenId: string, body: string, parentId?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  if (parentId) {
    const parent = await db.select({ id: communityComments.id }).from(communityComments).where(eq(communityComments.id, parentId)).limit(1);
    if (!parent[0]) throw new Error("COMMENT_PARENT_NOT_FOUND");
  }
  await db.insert(communityComments).values({ authorOpenId, body, parentId: parentId ?? null });
}

export async function updateCommunityComment(id: number, authorOpenId: string, body: string): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const result = await db.update(communityComments)
    .set({ body, updatedAt: new Date() })
    .where(and(eq(communityComments.id, id), eq(communityComments.authorOpenId, authorOpenId)));
  return result[0]?.affectedRows > 0;
}

export async function deleteCommunityComment(id: number, authorOpenId: string): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db.transaction(async tx => {
    const ownedComment = await tx.select({ id: communityComments.id })
      .from(communityComments)
      .where(and(eq(communityComments.id, id), eq(communityComments.authorOpenId, authorOpenId)))
      .limit(1);
    if (!ownedComment[0]) return false;
    await tx.update(communityComments).set({ parentId: null }).where(eq(communityComments.parentId, id));
    const result = await tx.delete(communityComments).where(eq(communityComments.id, id));
    return result[0]?.affectedRows > 0;
  });
}

export async function createAuthSession(input: { jti: string; userOpenId: string; expiresAt: Date }): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  await db.insert(authSessions).values(input);
}

export async function isAuthSessionActive(jti: string, userOpenId: string, now = new Date()): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  const rows = await db.select({ jti: authSessions.jti })
    .from(authSessions)
    .where(and(
      eq(authSessions.jti, jti),
      eq(authSessions.userOpenId, userOpenId),
      isNull(authSessions.revokedAt),
      sql`${authSessions.expiresAt} > ${now}`,
    ))
    .limit(1);
  return rows.length > 0;
}

export async function revokeAuthSessionsForUser(userOpenId: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(authSessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(authSessions.userOpenId, userOpenId), isNull(authSessions.revokedAt)));
}

export async function revokeAuthSession(jti: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(authSessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(authSessions.jti, jti), isNull(authSessions.revokedAt)));
}

export async function getAccountIdentities(userOpenId: string): Promise<AccountIdentity[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(accountIdentities).where(eq(accountIdentities.userOpenId, userOpenId)).orderBy(asc(accountIdentities.createdAt), asc(accountIdentities.id));
}

export async function getIdentityByProviderAccount(provider: string, providerAccountId: string): Promise<AccountIdentity | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(accountIdentities).where(sql`${accountIdentities.provider} = ${provider} AND ${accountIdentities.providerAccountId} = ${providerAccountId}`).limit(1);
  return rows[0];
}

/**
 * Devuelve la cuenta de Discord vinculada a un handle público para que los
 * avisos puedan mencionarla. Solo lee identidades ya vinculadas en el sitio.
 */
export async function findDiscordAccountIdByHandle(handle: string): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select({ providerAccountId: accountIdentities.providerAccountId })
    .from(accountIdentities)
    .where(and(eq(accountIdentities.provider, "discord"), sql`LOWER(${accountIdentities.providerUsername}) = ${handle.toLowerCase()}`))
    .limit(1);
  return rows[0]?.providerAccountId ?? null;
}

/**
 * Public OAuth must never reuse the private Manus owner profile as its session
 * principal. A linked social identity is canonical only when its owning user
 * is itself a public provider account.
 */
export async function getPublicCanonicalOpenId(provider: string, providerAccountId: string): Promise<string | undefined> {
  const identity = await getIdentityByProviderAccount(provider, providerAccountId);
  if (!identity) return undefined;
  const owner = await getUserByOpenId(identity.userOpenId);
  if (!owner || owner.loginMethod === "manus") return undefined;
  return identity.userOpenId;
}

export async function linkAccountIdentity(input: {
  userOpenId: string;
  provider: string;
  providerAccountId: string;
  providerUsername?: string | null;
  providerEmail?: string | null;
  providerAvatarUrl?: string | null;
  providerAvatarDecorationUrl?: string | null;
}): Promise<AccountIdentity> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const existing = await getIdentityByProviderAccount(input.provider, input.providerAccountId);
  if (existing && existing.userOpenId !== input.userOpenId) throw new Error("IDENTITY_ALREADY_LINKED");
  const ownProvider = await db.select().from(accountIdentities).where(sql`${accountIdentities.userOpenId} = ${input.userOpenId} AND ${accountIdentities.provider} = ${input.provider}`).limit(1);
  if (ownProvider[0] && ownProvider[0].providerAccountId !== input.providerAccountId) throw new Error("PROVIDER_ALREADY_LINKED");
  await db.insert(accountIdentities).values(input).onDuplicateKeyUpdate({ set: {
    providerUsername: input.providerUsername ?? null,
    providerEmail: input.providerEmail ?? null,
    providerAvatarUrl: input.providerAvatarUrl ?? null,
    providerAvatarDecorationUrl: input.providerAvatarDecorationUrl ?? null,
    updatedAt: new Date(),
  }});
  const linked = await getIdentityByProviderAccount(input.provider, input.providerAccountId);
  if (!linked) throw new Error("IDENTITY_LINK_FAILED");
  return linked;
}

export async function getAccountProfile(userOpenId: string) {
  const user = await getUserByOpenId(userOpenId);
  if (!user) return undefined;
  const identities = await getAccountIdentities(userOpenId);
  const providerAvatarUrl = identities.find(identity => Boolean(identity.providerAvatarUrl))?.providerAvatarUrl ?? null;
  const selectedProviderIdentity = user.avatarSource === "google" || user.avatarSource === "discord" || user.avatarSource === "twitch" || user.avatarSource === "kick"
    ? identities.find(identity => identity.provider === user.avatarSource) ?? null
    : null;
  const selectedProviderAvatar = selectedProviderIdentity?.providerAvatarUrl ?? null;
  const avatarDecorationUrl = user.avatarSource === "discord" && user.discordAvatarDecorationEnabled && selectedProviderAvatar
    ? selectedProviderIdentity?.providerAvatarDecorationUrl ?? null
    : null;
  const gravatarUrl = user.avatarSource === "gravatar" && user.email
    ? getGravatarUrl(user.email, 256, user.updatedAt.getTime())
    : null;
  const avatarUrl = user.avatarSource === "custom"
    ? user.avatarUrl
    : selectedProviderAvatar ?? gravatarUrl ?? user.avatarUrl ?? providerAvatarUrl;
  const avatarSource = avatarUrl
    ? user.avatarSource === "custom" && user.avatarUrl
      ? "custom"
      : selectedProviderAvatar
        ? user.avatarSource
        : gravatarUrl
          ? "gravatar"
          : user.avatarUrl
            ? "custom"
            : "provider"
    : "default";
  return {
    ...user,
    avatarUrl,
    customAvatarUrl: user.avatarUrl,
    avatarSource,
    avatarDecorationUrl,
    availableAvatarSources: identities
      .filter(identity => (identity.provider === "google" || identity.provider === "discord" || identity.provider === "twitch" || identity.provider === "kick")
        && (Boolean(identity.providerAvatarUrl) || identity.provider === "discord"))
      .map(identity => ({
        provider: identity.provider,
        label: identity.provider === "google" ? "Google" : identity.provider === "discord" ? "Discord" : identity.provider === "twitch" ? "Twitch" : "Kick",
        avatarUrl: identity.providerAvatarUrl ?? null,
        avatarDecorationUrl: identity.provider === "discord" ? identity.providerAvatarDecorationUrl : null,
        needsAvatarRefresh: identity.provider === "discord" && !identity.providerAvatarUrl,
      })),
    identities,
  };
}

export function getGravatarUrl(email: string, size = 256, revision?: number): string {
  const hash = createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
  const params = new URLSearchParams({ s: String(size), r: "g", d: "404" });
  if (revision) params.set("v", String(revision));
  return `https://gravatar.com/avatar/${hash}?${params.toString()}`;
}

export async function updateAccountProfile(userOpenId: string, input: {
  displayName?: string | null;
  nickname?: string | null;
  avatarUrl?: string | null;
  avatarKey?: string | null;
  avatarSource?: string | null;
  discordAvatarDecorationEnabled?: boolean;
  bannerUrl?: string | null;
  bannerKey?: string | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  await db.update(users).set({ ...input, updatedAt: new Date() }).where(eq(users.openId, userOpenId));
  const profile = await getAccountProfile(userOpenId);
  if (!profile) throw new Error("PROFILE_NOT_FOUND");
  return profile;
}

export async function deletePublicAccount(userOpenId: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  await db.transaction(async tx => {
    await tx.delete(accountIdentities).where(eq(accountIdentities.userOpenId, userOpenId));
    await tx.delete(users).where(eq(users.openId, userOpenId));
  });
}

export async function unlinkAccountIdentity(userOpenId: string, provider: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const identities = await getAccountIdentities(userOpenId);
  if (identities.length <= 1) throw new Error("LAST_IDENTITY");
  await db.delete(accountIdentities).where(sql`${accountIdentities.userOpenId} = ${userOpenId} AND ${accountIdentities.provider} = ${provider}`);
}

export async function recordSiteVisit(): Promise<number | null> {
  const db = await getDb();
  if (!db) return null;

  await db.insert(siteVisitCounter).values({ id: 1, totalVisits: 1 }).onDuplicateKeyUpdate({
    set: { totalVisits: sql`${siteVisitCounter.totalVisits} + 1` },
  });
  const rows = await db.select({ totalVisits: siteVisitCounter.totalVisits })
    .from(siteVisitCounter)
    .where(eq(siteVisitCounter.id, 1))
    .limit(1);
  return rows[0]?.totalVisits ?? null;
}

export async function getSiteVisitCount(): Promise<number | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select({ totalVisits: siteVisitCounter.totalVisits })
    .from(siteVisitCounter)
    .where(eq(siteVisitCounter.id, 1))
    .limit(1);
  return rows[0]?.totalVisits ?? 0;
}

export async function getSiteIncidents() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(siteIncidents).orderBy(desc(siteIncidents.startedAt)).limit(25);
}

function isDuplicateEntryError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: unknown; errno?: unknown };
  return candidate.code === "ER_DUP_ENTRY" || candidate.errno === 1062;
}

export async function claimSiteNotificationDelivery(input: {
  deliveryKey: string;
  category: "news" | "fix";
  updateKey: string;
}): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  const now = new Date();
  const leaseUntil = new Date(now.getTime() + 60_000);

  const existing = await db.select({
    status: siteNotificationDeliveries.status,
    attemptLeaseUntil: siteNotificationDeliveries.attemptLeaseUntil,
  })
    .from(siteNotificationDeliveries)
    .where(eq(siteNotificationDeliveries.deliveryKey, input.deliveryKey))
    .limit(1);
  if (existing[0]?.status === "delivered") return false;
  if (existing[0]?.status === "pending") {
    const result = await db.update(siteNotificationDeliveries)
      .set({ attemptLeaseUntil: leaseUntil, updatedAt: now })
      .where(and(
        eq(siteNotificationDeliveries.deliveryKey, input.deliveryKey),
        eq(siteNotificationDeliveries.status, "pending"),
        or(isNull(siteNotificationDeliveries.attemptLeaseUntil), lt(siteNotificationDeliveries.attemptLeaseUntil, now)),
      ));
    return result[0].affectedRows > 0;
  }

  try {
    await db.insert(siteNotificationDeliveries).values({
      deliveryKey: input.deliveryKey,
      category: input.category,
      updateKey: input.updateKey,
      status: "pending",
      attemptLeaseUntil: leaseUntil,
    });
    return true;
  } catch (error) {
    if (isDuplicateEntryError(error)) return false;
    throw error;
  }
}

export async function markSiteNotificationDelivered(deliveryKey: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(siteNotificationDeliveries)
    .set({ status: "delivered", deliveredAt: new Date(), attemptLeaseUntil: null, updatedAt: new Date() })
    .where(eq(siteNotificationDeliveries.deliveryKey, deliveryKey));
}

export async function isSiteAutomationTask(jobKey: string, taskUid: string): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  const rows = await db.select({ id: siteAutomationJobs.id })
    .from(siteAutomationJobs)
    .where(and(eq(siteAutomationJobs.jobKey, jobKey), eq(siteAutomationJobs.scheduleCronTaskUid, taskUid)))
    .limit(1);
  return Boolean(rows[0]);
}

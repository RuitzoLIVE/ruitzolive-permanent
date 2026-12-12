import { and, asc, desc, eq, inArray, isNull, lt, ne, or, sql } from "drizzle-orm";
import { createHash } from "node:crypto";
import { drizzle } from "drizzle-orm/mysql2";
import { AccountIdentity, InsertUser, accountIdentities, authSessions, communityComments, siteAutomationJobs, siteIncidents, siteNotificationDeliveries, siteVisitCounter, spotifyOAuthTokens, spotifyPublicPlaylistCache, users, communityCommentReactions, communityCommentVotes, communityReports, communityNotifications } from "../drizzle/schema";
import { ENV } from './_core/env';
import { normalizeCommunityMedia, type CommunityMediaInput } from "./communityMedia";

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

export async function clearSpotifyOAuthToken() {
  const db = await getDb();
  if (!db) return false;
  await db.delete(spotifyOAuthTokens).where(eq(spotifyOAuthTokens.id, 1));
  return true;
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

type AvatarUser = {
  avatarUrl: string | null;
  avatarSource: string | null;
  email: string | null;
  updatedAt: Date;
};

type AvatarIdentity = Pick<AccountIdentity, "provider" | "providerAvatarUrl">;

/** Returns the same public avatar selected in /cuenta without exposing identity records. */
export function resolveProfileAvatarUrl(user: AvatarUser, identities: AvatarIdentity[]): string | null {
  const selectedProviderAvatar = user.avatarSource === "google" || user.avatarSource === "discord" || user.avatarSource === "twitch" || user.avatarSource === "kick"
    ? identities.find(identity => identity.provider === user.avatarSource)?.providerAvatarUrl ?? null
    : null;
  const gravatarUrl = user.avatarSource === "gravatar" && user.email
    ? getGravatarUrl(user.email, 256, user.updatedAt.getTime())
    : null;
  const linkedProviderAvatar = identities.find(identity => Boolean(identity.providerAvatarUrl))?.providerAvatarUrl ?? null;

  return user.avatarSource === "custom"
    ? user.avatarUrl
    : selectedProviderAvatar ?? gravatarUrl ?? user.avatarUrl ?? linkedProviderAvatar;
}

export async function getCommunityComments(viewerOpenId?: string, sort: "recent" | "popular" | "replies" = "recent") {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({
    id: communityComments.id,
    authorOpenId: communityComments.authorOpenId,
    parentId: communityComments.parentId,
    body: communityComments.body,
    gifProvider: communityComments.gifProvider,
    gifId: communityComments.gifId,
    gifTitle: communityComments.gifTitle,
    gifPreviewUrl: communityComments.gifPreviewUrl,
    gifMediaUrl: communityComments.gifMediaUrl,
    gifAttributionUrl: communityComments.gifAttributionUrl,
    mediaType: communityComments.mediaType,
    mediaKey: communityComments.mediaKey,
    mediaUrl: communityComments.mediaUrl,
    mediaName: communityComments.mediaName,
    mediaMimeType: communityComments.mediaMimeType,
    mediaSize: communityComments.mediaSize,
    createdAt: communityComments.createdAt,
    updatedAt: communityComments.updatedAt,
    authorId: users.id,
    author: { displayName: users.displayName, nickname: users.nickname, name: users.name, avatarUrl: users.avatarUrl, avatarSource: users.avatarSource, email: users.email, updatedAt: users.updatedAt },
  }).from(communityComments).innerJoin(users, eq(users.openId, communityComments.authorOpenId)).limit(100);
  const ids = rows.map(row => row.id);
  if (!ids.length) return [];
  const authorOpenIds = Array.from(new Set(rows.map(row => row.authorOpenId)));
  const authorIdentities = await db.select({ userOpenId: accountIdentities.userOpenId, provider: accountIdentities.provider, providerAvatarUrl: accountIdentities.providerAvatarUrl })
    .from(accountIdentities)
    .where(inArray(accountIdentities.userOpenId, authorOpenIds));
  const identitiesByAuthor = new Map<string, AvatarIdentity[]>();
  for (const identity of authorIdentities) {
    const current = identitiesByAuthor.get(identity.userOpenId) ?? [];
    current.push({ provider: identity.provider, providerAvatarUrl: identity.providerAvatarUrl });
    identitiesByAuthor.set(identity.userOpenId, current);
  }
  const reactions = await db.select().from(communityCommentReactions).where(inArray(communityCommentReactions.commentId, ids));
  const votes = await db.select().from(communityCommentVotes).where(inArray(communityCommentVotes.commentId, ids));
  const replyCounts = new Map<number, number>();
  for (const row of rows) if (row.parentId !== null) replyCounts.set(row.parentId, (replyCounts.get(row.parentId) ?? 0) + 1);
  const result = rows.map(({ authorOpenId, authorId, ...comment }) => {
    const ownVote = votes.find(vote => vote.commentId === comment.id && vote.userOpenId === viewerOpenId)?.value ?? 0;
    const commentVotes = votes.filter(vote => vote.commentId === comment.id);
    const reactionCounts = Object.fromEntries(reactions.filter(reaction => reaction.commentId === comment.id).reduce((map, reaction) => map.set(reaction.reaction, (map.get(reaction.reaction) ?? 0) + 1), new Map<string, number>()));
    const myReactions = reactions.filter(reaction => reaction.commentId === comment.id && reaction.userOpenId === viewerOpenId).map(reaction => reaction.reaction);
    const gif = comment.gifProvider && comment.gifId && comment.gifPreviewUrl && comment.gifMediaUrl && comment.gifAttributionUrl ? {
      provider: comment.gifProvider,
      id: comment.gifId,
      title: comment.gifTitle ?? "GIF",
      previewUrl: comment.gifPreviewUrl,
      mediaUrl: comment.gifMediaUrl,
      attributionUrl: comment.gifAttributionUrl,
    } : null;
    const media = comment.mediaType && comment.mediaKey && comment.mediaUrl && comment.mediaName && comment.mediaMimeType && comment.mediaSize ? {
      type: comment.mediaType,
      key: comment.mediaKey,
      url: comment.mediaUrl,
      name: comment.mediaName,
      mimeType: comment.mediaMimeType,
      size: comment.mediaSize,
    } : null;
    return {
      ...comment,
      gif,
      media,
      author: {
        displayName: comment.author.displayName,
        nickname: comment.author.nickname,
        name: comment.author.name,
        avatarUrl: resolveProfileAvatarUrl(comment.author, identitiesByAuthor.get(authorOpenId) ?? []),
        publicId: authorId,
      },
      isOwner: Boolean(viewerOpenId && authorOpenId === viewerOpenId),
      replyCount: replyCounts.get(comment.id) ?? 0,
      voteScore: commentVotes.reduce((sum, vote) => sum + vote.value, 0),
      myVote: ownVote,
      reactionCounts,
      myReactions,
    };
  });
  return result.sort((a, b) => sort === "popular" ? (b.voteScore + Object.values(b.reactionCounts).reduce((x, y) => x + y, 0)) - (a.voteScore + Object.values(a.reactionCounts).reduce((x, y) => x + y, 0)) || b.id - a.id : sort === "replies" ? b.replyCount - a.replyCount || b.id - a.id : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() || b.id - a.id);
}

const COMMENT_MIN_INTERVAL_MS = 20_000;
const COMMENT_DUPLICATE_WINDOW_MS = 10 * 60_000;

function normalizeCommentBody(body: string) { return body.replace(/\s+/g, " ").trim(); }

export type CommunityGifInput = {
  provider: "giphy" | "klipy";
  id: string;
  title: string;
  previewUrl: string;
  mediaUrl: string;
  attributionUrl: string;
};

const GIF_HOSTS = {
  giphy: { media: ["giphy.com"], attribution: ["giphy.com"] },
  klipy: { media: ["klipy.com"], attribution: ["klipy.com"] },
} as const;

function isAllowedHttpsUrl(value: string, hosts: readonly string[]) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && hosts.some(host => url.hostname === host || url.hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

function normalizeGif(gif: CommunityGifInput | null | undefined): CommunityGifInput | null {
  if (!gif) return null;
  const id = gif.id.trim();
  const title = gif.title.trim().slice(0, 255) || "GIF";
  const hosts = GIF_HOSTS[gif.provider];
  if (!/^[A-Za-z0-9_-]{1,191}$/.test(id) || !hosts || !isAllowedHttpsUrl(gif.previewUrl, hosts.media) || !isAllowedHttpsUrl(gif.mediaUrl, hosts.media) || !isAllowedHttpsUrl(gif.attributionUrl, hosts.attribution)) throw new Error("GIF_REFERENCE_INVALID");
  return { provider: gif.provider, id, title, previewUrl: gif.previewUrl, mediaUrl: gif.mediaUrl, attributionUrl: gif.attributionUrl };
}

export async function createCommunityComment(authorOpenId: string, body: string, parentId?: number, gif?: CommunityGifInput | null, media?: CommunityMediaInput | null) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const cleanBody = normalizeCommentBody(body);
  const cleanGif = normalizeGif(gif);
  const cleanMedia = normalizeCommunityMedia(media);
  if (!cleanBody && !cleanGif && !cleanMedia) throw new Error("COMMENT_EMPTY");
  if (cleanGif && cleanMedia) throw new Error("MEDIA_MULTIPLE_NOT_ALLOWED");
  const recent = await db.select({ body: communityComments.body, createdAt: communityComments.createdAt }).from(communityComments).where(eq(communityComments.authorOpenId, authorOpenId)).orderBy(desc(communityComments.createdAt)).limit(5);
  const now = Date.now();
  if (recent[0] && now - new Date(recent[0].createdAt).getTime() < COMMENT_MIN_INTERVAL_MS) throw new Error("COMMENT_RATE_LIMIT");
  if (recent.some(item => item.body === cleanBody && now - new Date(item.createdAt).getTime() < COMMENT_DUPLICATE_WINDOW_MS)) throw new Error("COMMENT_DUPLICATE");
  if (parentId) {
    const parent = await db.select({ id: communityComments.id, authorOpenId: communityComments.authorOpenId }).from(communityComments).where(eq(communityComments.id, parentId)).limit(1);
    if (!parent[0]) throw new Error("COMMENT_PARENT_NOT_FOUND");
    const result = await db.insert(communityComments).values({ authorOpenId, body: cleanBody, parentId, gifProvider: cleanGif?.provider ?? null, gifId: cleanGif?.id ?? null, gifTitle: cleanGif?.title ?? null, gifPreviewUrl: cleanGif?.previewUrl ?? null, gifMediaUrl: cleanGif?.mediaUrl ?? null, gifAttributionUrl: cleanGif?.attributionUrl ?? null, mediaType: cleanMedia?.type ?? null, mediaKey: cleanMedia?.key ?? null, mediaUrl: cleanMedia?.url ?? null, mediaName: cleanMedia?.name ?? null, mediaMimeType: cleanMedia?.mimeType ?? null, mediaSize: cleanMedia?.size ?? null }).$returningId();
    const commentId = Number(result[0]?.id);
    if (parent[0].authorOpenId !== authorOpenId) await db.insert(communityNotifications).values({ recipientOpenId: parent[0].authorOpenId, actorOpenId: authorOpenId, commentId, type: "reply", bodyPreview: cleanBody.slice(0, 180) });
    await createMentionNotifications(db, authorOpenId, commentId, cleanBody);
    return commentId;
  }
  const result = await db.insert(communityComments).values({ authorOpenId, body: cleanBody, parentId: null, gifProvider: cleanGif?.provider ?? null, gifId: cleanGif?.id ?? null, gifTitle: cleanGif?.title ?? null, gifPreviewUrl: cleanGif?.previewUrl ?? null, gifMediaUrl: cleanGif?.mediaUrl ?? null, gifAttributionUrl: cleanGif?.attributionUrl ?? null, mediaType: cleanMedia?.type ?? null, mediaKey: cleanMedia?.key ?? null, mediaUrl: cleanMedia?.url ?? null, mediaName: cleanMedia?.name ?? null, mediaMimeType: cleanMedia?.mimeType ?? null, mediaSize: cleanMedia?.size ?? null }).$returningId();
  const commentId = Number(result[0]?.id);
  await createMentionNotifications(db, authorOpenId, commentId, cleanBody);
  return commentId;
}

async function createMentionNotifications(db: any, actorOpenId: string, commentId: number, body: string) {
  const names = (body.match(/@[^\s@]{2,60}/g) ?? []).map(match => match.slice(1).replace(/[.,!?;:]+$/, "").toLowerCase());
  if (!names.length) return;
  const allUsers = await db.select({ openId: users.openId, displayName: users.displayName, nickname: users.nickname, name: users.name }).from(users).limit(1000);
  const recipients = allUsers.filter((user: any) => user.openId !== actorOpenId && [user.nickname, user.displayName, user.name].filter(Boolean).some((value: string) => names.includes(value.toLowerCase().replace(/^@/, ""))));
  for (const recipient of recipients) await db.insert(communityNotifications).values({ recipientOpenId: recipient.openId, actorOpenId, commentId, type: "mention", bodyPreview: body.slice(0, 180) });
}

export async function toggleCommunityReaction(commentId: number, userOpenId: string, reaction: string) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  const existing = await db.select({ id: communityCommentReactions.id }).from(communityCommentReactions).where(and(eq(communityCommentReactions.commentId, commentId), eq(communityCommentReactions.userOpenId, userOpenId), eq(communityCommentReactions.reaction, reaction))).limit(1);
  if (existing[0]) await db.delete(communityCommentReactions).where(eq(communityCommentReactions.id, existing[0].id));
  else await db.insert(communityCommentReactions).values({ commentId, userOpenId, reaction });
  return { active: !existing[0] };
}

export async function setCommunityVote(commentId: number, userOpenId: string, value: number) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  const existing = await db.select({ id: communityCommentVotes.id, value: communityCommentVotes.value }).from(communityCommentVotes).where(and(eq(communityCommentVotes.commentId, commentId), eq(communityCommentVotes.userOpenId, userOpenId))).limit(1);
  if (existing[0] && existing[0].value === value) await db.delete(communityCommentVotes).where(eq(communityCommentVotes.id, existing[0].id));
  else if (existing[0]) await db.update(communityCommentVotes).set({ value, updatedAt: new Date() }).where(eq(communityCommentVotes.id, existing[0].id));
  else await db.insert(communityCommentVotes).values({ commentId, userOpenId, value });
  return { value: existing[0]?.value === value ? 0 : value };
}

export async function getCommunityNotifications(userOpenId: string) {
  const db = await getDb(); if (!db) return [];
  return db.select({ id: communityNotifications.id, commentId: communityNotifications.commentId, type: communityNotifications.type, bodyPreview: communityNotifications.bodyPreview, readAt: communityNotifications.readAt, createdAt: communityNotifications.createdAt, actor: { displayName: users.displayName, nickname: users.nickname, name: users.name } }).from(communityNotifications).innerJoin(users, eq(users.openId, communityNotifications.actorOpenId)).where(eq(communityNotifications.recipientOpenId, userOpenId)).orderBy(desc(communityNotifications.createdAt)).limit(50);
}

export async function markCommunityNotificationsRead(userOpenId: string) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  await db.update(communityNotifications).set({ readAt: new Date() }).where(and(eq(communityNotifications.recipientOpenId, userOpenId), isNull(communityNotifications.readAt)));
  return { success: true };
}

export async function markCommunityNotificationRead(userOpenId: string, notificationId: number) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  await db.update(communityNotifications)
    .set({ readAt: new Date() })
    .where(and(
      eq(communityNotifications.id, notificationId),
      eq(communityNotifications.recipientOpenId, userOpenId),
      isNull(communityNotifications.readAt),
    ));
  return { success: true };
}

export async function createCommunityReport(input: { commentId: number; reporterOpenId: string; reason: "spam" | "harassment" | "hate" | "sexual" | "copyright" | "other"; details?: string }) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  const comment = await db.select({ id: communityComments.id }).from(communityComments).where(eq(communityComments.id, input.commentId)).limit(1);
  if (!comment[0]) throw new Error("COMMENT_NOT_FOUND");
  const duplicate = await db.select({ id: communityReports.id }).from(communityReports).where(and(eq(communityReports.commentId, input.commentId), eq(communityReports.reporterOpenId, input.reporterOpenId), eq(communityReports.status, "pending"))).limit(1);
  if (duplicate[0]) throw new Error("REPORT_ALREADY_EXISTS");
  await db.insert(communityReports).values({ ...input, details: input.details?.trim() || null });
  return { success: true } as const;
}

export async function getCommunityReports(reporterOpenId: string) {
  const db = await getDb(); if (!db) return [];
  return db.select().from(communityReports).where(eq(communityReports.reporterOpenId, reporterOpenId)).orderBy(desc(communityReports.createdAt)).limit(50);
}

export async function updateCommunityComment(id: number, authorOpenId: string, body: string, gif?: CommunityGifInput | null, media?: CommunityMediaInput | null): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const cleanBody = normalizeCommentBody(body);
  const cleanGif = normalizeGif(gif);
  const cleanMedia = normalizeCommunityMedia(media);
  if (!cleanBody && !cleanGif && !cleanMedia) throw new Error("COMMENT_EMPTY");
  if (cleanGif && cleanMedia) throw new Error("MEDIA_MULTIPLE_NOT_ALLOWED");
  const result = await db.update(communityComments).set({ body: cleanBody, gifProvider: cleanGif?.provider ?? null, gifId: cleanGif?.id ?? null, gifTitle: cleanGif?.title ?? null, gifPreviewUrl: cleanGif?.previewUrl ?? null, gifMediaUrl: cleanGif?.mediaUrl ?? null, gifAttributionUrl: cleanGif?.attributionUrl ?? null, mediaType: cleanMedia?.type ?? null, mediaKey: cleanMedia?.key ?? null, mediaUrl: cleanMedia?.url ?? null, mediaName: cleanMedia?.name ?? null, mediaMimeType: cleanMedia?.mimeType ?? null, mediaSize: cleanMedia?.size ?? null, updatedAt: new Date() }).where(and(eq(communityComments.id, id), eq(communityComments.authorOpenId, authorOpenId)));
  return result[0]?.affectedRows > 0;
}

export async function deleteCommunityComment(id: number, authorOpenId: string): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  return db.transaction(async tx => {
    const owned = await tx.select({ id: communityComments.id }).from(communityComments).where(and(eq(communityComments.id, id), eq(communityComments.authorOpenId, authorOpenId))).limit(1);
    if (!owned[0]) return false;
    await tx.update(communityComments).set({ parentId: null }).where(eq(communityComments.parentId, id));
    const result = await tx.delete(communityComments).where(eq(communityComments.id, id));
    return result[0]?.affectedRows > 0;
  });
}

export async function getPublicCommunityProfile(userId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const numericId = Number(userId);
  const condition = Number.isInteger(numericId) && numericId > 0 ? eq(users.id, numericId) : eq(users.nickname, userId);
  const rows = await db.select({ id: users.id, displayName: users.displayName, nickname: users.nickname, name: users.name, avatarUrl: users.avatarUrl, createdAt: users.createdAt }).from(users).where(condition).limit(1);
  const profile = rows[0];
  if (!profile) return undefined;
  const comments = await getCommunityComments(undefined, "recent");
  return {
    profile: { id: profile.id, displayName: profile.displayName, nickname: profile.nickname, name: profile.name, avatarUrl: profile.avatarUrl, createdAt: profile.createdAt },
    comments: comments.filter(comment => comment.author.publicId === profile.id),
  };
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
  if (input.nickname?.trim()) {
    const handle = input.nickname.trim();
    const duplicate = await db.select({ id: users.id }).from(users).where(and(eq(users.nickname, handle), ne(users.openId, userOpenId))).limit(1);
    if (duplicate.length) throw new Error("HANDLE_ALREADY_TAKEN");
  }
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

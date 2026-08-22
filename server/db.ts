import { desc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { AccountIdentity, BloggerPost, BloggerSyncState, InsertUser, accountIdentities, bloggerPosts, bloggerSyncState, siteIncidents, siteVisitCounter, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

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

export async function getAccountIdentities(userOpenId: string): Promise<AccountIdentity[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(accountIdentities).where(eq(accountIdentities.userOpenId, userOpenId));
}

export async function getIdentityByProviderAccount(provider: string, providerAccountId: string): Promise<AccountIdentity | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(accountIdentities).where(sql`${accountIdentities.provider} = ${provider} AND ${accountIdentities.providerAccountId} = ${providerAccountId}`).limit(1);
  return rows[0];
}

export async function linkAccountIdentity(input: {
  userOpenId: string;
  provider: string;
  providerAccountId: string;
  providerUsername?: string | null;
  providerEmail?: string | null;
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
    updatedAt: new Date(),
  }});
  const linked = await getIdentityByProviderAccount(input.provider, input.providerAccountId);
  if (!linked) throw new Error("IDENTITY_LINK_FAILED");
  return linked;
}

export async function unlinkAccountIdentity(userOpenId: string, provider: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const identities = await getAccountIdentities(userOpenId);
  if (identities.length <= 1) throw new Error("LAST_IDENTITY");
  await db.delete(accountIdentities).where(sql`${accountIdentities.userOpenId} = ${userOpenId} AND ${accountIdentities.provider} = ${provider}`);
}

export async function upsertBloggerPost(input: {
  bloggerId: string;
  canonicalUrl: string;
  title: string;
  slug: string;
  contentHtml: string;
  excerpt?: string | null;
  publishedAt: Date;
  sourceUpdatedAt: Date;
  labelsJson?: string | null;
}): Promise<BloggerPost | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(bloggerPosts).values(input).onDuplicateKeyUpdate({ set: {
    canonicalUrl: input.canonicalUrl,
    title: input.title,
    slug: input.slug,
    contentHtml: input.contentHtml,
    excerpt: input.excerpt ?? null,
    publishedAt: input.publishedAt,
    sourceUpdatedAt: input.sourceUpdatedAt,
    labelsJson: input.labelsJson ?? null,
    updatedAt: new Date(),
  }});
  const rows = await db.select().from(bloggerPosts).where(eq(bloggerPosts.bloggerId, input.bloggerId)).limit(1);
  return rows[0];
}

export async function listBloggerPosts(limit = 50, offset = 0): Promise<BloggerPost[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bloggerPosts)
    .orderBy(desc(bloggerPosts.publishedAt))
    .limit(limit)
    .offset(offset);
}

export async function getBloggerSyncState(source: string): Promise<BloggerSyncState | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(bloggerSyncState).where(eq(bloggerSyncState.source, source)).limit(1);
  return rows[0];
}

export async function getBloggerSyncStateByTaskUid(taskUid: string): Promise<BloggerSyncState | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(bloggerSyncState).where(eq(bloggerSyncState.scheduleCronTaskUid, taskUid)).limit(1);
  return rows[0];
}

export async function updateBloggerSyncState(input: {
  source: string;
  feedUrl: string;
  lastSuccessfulSyncAt?: Date | null;
  lastSeenPublishedAt?: Date | null;
  lastError?: string | null;
  scheduleCronTaskUid?: string | null;
}): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const updateSet: Record<string, unknown> = {
    feedUrl: input.feedUrl,
    updatedAt: new Date(),
  };
  if (input.lastSuccessfulSyncAt !== undefined) updateSet.lastSuccessfulSyncAt = input.lastSuccessfulSyncAt;
  if (input.lastSeenPublishedAt !== undefined) updateSet.lastSeenPublishedAt = input.lastSeenPublishedAt;
  if (input.lastError !== undefined) updateSet.lastError = input.lastError;
  if (input.scheduleCronTaskUid !== undefined) updateSet.scheduleCronTaskUid = input.scheduleCronTaskUid;
  await db.insert(bloggerSyncState).values(input).onDuplicateKeyUpdate({ set: updateSet });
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

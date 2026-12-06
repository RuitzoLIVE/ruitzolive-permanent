import { boolean, int, mysqlEnum, mysqlTable, text, timestamp, varchar, unique } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  displayName: varchar("displayName", { length: 100 }),
  nickname: varchar("nickname", { length: 60 }),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  avatarUrl: varchar("avatarUrl", { length: 500 }),
  avatarKey: varchar("avatarKey", { length: 500 }),
  avatarSource: varchar("avatarSource", { length: 32 }),
  discordAvatarDecorationEnabled: boolean("discordAvatarDecorationEnabled").default(true).notNull(),
  bannerUrl: varchar("bannerUrl", { length: 500 }),
  bannerKey: varchar("bannerKey", { length: 500 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

/** Server-side session registry used to revoke otherwise valid JWTs. */
export const authSessions = mysqlTable("auth_sessions", {
  id: int("id").autoincrement().primaryKey(),
  jti: varchar("jti", { length: 128 }).notNull().unique(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  revokedAt: timestamp("revokedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/** External identities attached to one canonical local profile. */
export const accountIdentities = mysqlTable("account_identities", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  provider: varchar("provider", { length: 32 }).notNull(),
  providerAccountId: varchar("providerAccountId", { length: 191 }).notNull(),
  providerUsername: varchar("providerUsername", { length: 191 }),
  providerEmail: varchar("providerEmail", { length: 320 }),
  providerAvatarUrl: varchar("providerAvatarUrl", { length: 500 }),
  providerAvatarDecorationUrl: varchar("providerAvatarDecorationUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  providerAccountUnique: unique("account_identities_provider_account_unique").on(table.provider, table.providerAccountId),
  userProviderUnique: unique("account_identities_user_provider_unique").on(table.userOpenId, table.provider),
}));

export const siteVisitCounter = mysqlTable("site_visit_counter", {
  id: int("id").primaryKey(),
  totalVisits: int("totalVisits").default(0).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** Public comments authored by authenticated community members. */
export const communityComments = mysqlTable("community_comments", {
  id: int("id").autoincrement().primaryKey(),
  authorOpenId: varchar("authorOpenId", { length: 64 }).notNull(),
  parentId: int("parentId"),
  body: varchar("body", { length: 1000 }).notNull(),
  gifProvider: varchar("gifProvider", { length: 16 }),
  gifId: varchar("gifId", { length: 191 }),
  gifTitle: varchar("gifTitle", { length: 255 }),
  gifPreviewUrl: varchar("gifPreviewUrl", { length: 1000 }),
  gifMediaUrl: varchar("gifMediaUrl", { length: 1000 }),
  gifAttributionUrl: varchar("gifAttributionUrl", { length: 500 }),
  mediaType: varchar("mediaType", { length: 16 }),
  mediaKey: varchar("mediaKey", { length: 255 }),
  mediaUrl: varchar("mediaUrl", { length: 1000 }),
  mediaName: varchar("mediaName", { length: 255 }),
  mediaMimeType: varchar("mediaMimeType", { length: 100 }),
  mediaSize: int("mediaSize"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** One reaction per user, comment and emoji. */
export const communityCommentReactions = mysqlTable("community_comment_reactions", {
  id: int("id").autoincrement().primaryKey(),
  commentId: int("commentId").notNull(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  reaction: varchar("reaction", { length: 16 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  commentUserReactionUnique: unique("community_comment_reactions_comment_user_reaction_unique").on(table.commentId, table.userOpenId, table.reaction),
}));

/** A single like/dislike vote per authenticated user and comment. */
export const communityCommentVotes = mysqlTable("community_comment_votes", {
  id: int("id").autoincrement().primaryKey(),
  commentId: int("commentId").notNull(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  value: int("value").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  commentUserVoteUnique: unique("community_comment_votes_comment_user_unique").on(table.commentId, table.userOpenId),
}));

export const communityReports = mysqlTable("community_reports", {
  id: int("id").autoincrement().primaryKey(),
  commentId: int("commentId").notNull(),
  reporterOpenId: varchar("reporterOpenId", { length: 64 }).notNull(),
  reason: mysqlEnum("reason", ["spam", "harassment", "hate", "sexual", "copyright", "other"]).notNull(),
  details: varchar("details", { length: 1000 }),
  status: mysqlEnum("status", ["pending", "reviewed", "resolved", "dismissed"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const communityNotifications = mysqlTable("community_notifications", {
  id: int("id").autoincrement().primaryKey(),
  recipientOpenId: varchar("recipientOpenId", { length: 64 }).notNull(),
  actorOpenId: varchar("actorOpenId", { length: 64 }).notNull(),
  commentId: int("commentId").notNull(),
  type: mysqlEnum("type", ["reply", "mention"]).notNull(),
  bodyPreview: varchar("bodyPreview", { length: 180 }).notNull(),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const bloggerPosts = mysqlTable("blogger_posts", {
  id: int("id").autoincrement().primaryKey(),
  bloggerId: varchar("bloggerId", { length: 191 }).notNull().unique(),
  canonicalUrl: varchar("canonicalUrl", { length: 191 }).notNull().unique(),
  title: varchar("title", { length: 500 }).notNull(),
  slug: varchar("slug", { length: 191 }).notNull(),
  contentHtml: text("contentHtml").notNull(),
  excerpt: text("excerpt"),
  publishedAt: timestamp("publishedAt").notNull(),
  sourceUpdatedAt: timestamp("sourceUpdatedAt").notNull(),
  importedAt: timestamp("importedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  labelsJson: text("labelsJson"),
});

export const bloggerSyncState = mysqlTable("blogger_sync_state", {
  id: int("id").autoincrement().primaryKey(),
  source: varchar("source", { length: 64 }).notNull().unique(),
  feedUrl: varchar("feedUrl", { length: 500 }).notNull(),
  lastSuccessfulSyncAt: timestamp("lastSuccessfulSyncAt"),
  lastSeenPublishedAt: timestamp("lastSeenPublishedAt"),
  lastError: text("lastError"),
  scheduleCronTaskUid: varchar("scheduleCronTaskUid", { length: 65 }).unique(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const siteIncidents = mysqlTable("site_incidents", {
  id: int("id").autoincrement().primaryKey(),
  component: varchar("component", { length: 120 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["investigating", "identified", "monitoring", "resolved", "unresolved"]).notNull(),
  startedAt: timestamp("startedAt").notNull(),
  resolvedAt: timestamp("resolvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/** Delivery state for sanitised, versioned Discord update notices. */
export const siteNotificationDeliveries = mysqlTable("site_notification_deliveries", {
  id: int("id").autoincrement().primaryKey(),
  deliveryKey: varchar("deliveryKey", { length: 191 }).notNull().unique(),
  category: mysqlEnum("category", ["news", "fix"]).notNull(),
  updateKey: varchar("updateKey", { length: 120 }).notNull(),
  status: mysqlEnum("status", ["pending", "delivered"]).default("pending").notNull(),
  attemptLeaseUntil: timestamp("attemptLeaseUntil"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  deliveredAt: timestamp("deliveredAt"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** Registered project-level Heartbeat tasks accepted by scheduled handlers. */
export const siteAutomationJobs = mysqlTable("site_automation_jobs", {
  id: int("id").autoincrement().primaryKey(),
  jobKey: varchar("jobKey", { length: 64 }).notNull().unique(),
  scheduleCronTaskUid: varchar("scheduleCronTaskUid", { length: 65 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** Single owner-managed Spotify OAuth token; the refresh token is encrypted before storage. */
export const spotifyOAuthTokens = mysqlTable("spotify_oauth_tokens", {
  id: int("id").primaryKey(),
  encryptedRefreshToken: text("encryptedRefreshToken").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** Cache of verified public Spotify playlists, used when the provider is temporarily unavailable. */
export const spotifyPublicPlaylistCache = mysqlTable("spotify_public_playlist_cache", {
  id: int("id").autoincrement().primaryKey(),
  profileId: varchar("profileId", { length: 64 }).notNull(),
  offset: int("offset").notNull(),
  pageLimit: int("pageLimit").notNull(),
  total: int("total").notNull(),
  playlistsJson: text("playlistsJson").notNull(),
  fetchedAt: timestamp("fetchedAt").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  profileOffsetUnique: unique("spotify_public_playlist_cache_profile_offset_unique").on(table.profileId, table.offset, table.pageLimit),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type AuthSession = typeof authSessions.$inferSelect;
export type InsertAuthSession = typeof authSessions.$inferInsert;
export type AccountIdentity = typeof accountIdentities.$inferSelect;
export type InsertAccountIdentity = typeof accountIdentities.$inferInsert;
export type SiteVisitCounter = typeof siteVisitCounter.$inferSelect;
export type CommunityComment = typeof communityComments.$inferSelect;
export type CommunityCommentReaction = typeof communityCommentReactions.$inferSelect;
export type CommunityCommentVote = typeof communityCommentVotes.$inferSelect;
export type CommunityReport = typeof communityReports.$inferSelect;
export type CommunityNotification = typeof communityNotifications.$inferSelect;
export type SiteIncident = typeof siteIncidents.$inferSelect;
export type BloggerPost = typeof bloggerPosts.$inferSelect;
export type BloggerSyncState = typeof bloggerSyncState.$inferSelect;
export type SiteNotificationDelivery = typeof siteNotificationDeliveries.$inferSelect;
export type SiteAutomationJob = typeof siteAutomationJobs.$inferSelect;
export type SpotifyOAuthToken = typeof spotifyOAuthTokens.$inferSelect;
export type SpotifyPublicPlaylistCache = typeof spotifyPublicPlaylistCache.$inferSelect;

import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, unique } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

/** External identities attached to one canonical local profile. */
export const accountIdentities = mysqlTable("account_identities", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  provider: varchar("provider", { length: 32 }).notNull(),
  providerAccountId: varchar("providerAccountId", { length: 191 }).notNull(),
  providerUsername: varchar("providerUsername", { length: 191 }),
  providerEmail: varchar("providerEmail", { length: 320 }),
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

export const siteIncidents = mysqlTable("site_incidents", {
  id: int("id").autoincrement().primaryKey(),
  component: varchar("component", { length: 120 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["investigating", "identified", "monitoring", "resolved"]).notNull(),
  startedAt: timestamp("startedAt").notNull(),
  resolvedAt: timestamp("resolvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type AccountIdentity = typeof accountIdentities.$inferSelect;
export type InsertAccountIdentity = typeof accountIdentities.$inferInsert;
export type SiteVisitCounter = typeof siteVisitCounter.$inferSelect;
export type SiteIncident = typeof siteIncidents.$inferSelect;

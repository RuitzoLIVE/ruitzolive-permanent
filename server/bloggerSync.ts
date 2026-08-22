import { XMLParser } from "fast-xml-parser";
import { listBloggerPosts, updateBloggerSyncState, upsertBloggerPost } from "./db";

export const BLOGGER_FEED_URL = "https://ruitzolive.blogspot.com/feeds/posts/default?alt=atom&max-results=500";
export const BLOGGER_SOURCE = "ruitzolive-blogger";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  cdataPropName: "#cdata",
  textNodeName: "#text",
  isArray: (name) => name === "entry" || name === "link" || name === "category",
});

function asText(value: unknown): string {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return "";
  const record = value as Record<string, unknown>;
  return String(record["#cdata"] ?? record["#text"] ?? "");
}

function sanitizeHtml(input: string): string {
  return input
    .replace(/<\/?(script|style|iframe|object|embed|form|textarea|select|button)[^>]*>[\s\S]*?<\/?\1\s*>/gi, "")
    .replace(/<[^>]+\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(?:href|src)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*'|\s*javascript:[^\s>]+)/gi, "")
    .trim();
}

function canonicalLink(entry: Record<string, unknown>): string {
  const links = Array.isArray(entry.link) ? entry.link : [];
  const alternate = links.find((link) => (link as Record<string, unknown>)["@_rel"] === "alternate") as Record<string, unknown> | undefined;
  return String(alternate?.["@_href"] ?? (links[0] as Record<string, unknown> | undefined)?.["@_href"] ?? "");
}

function slugFromUrl(url: string, fallback: string): string {
  const last = url.split("/").filter(Boolean).pop() ?? fallback;
  return decodeURIComponent(last).replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-|-$/g, "").slice(0, 191) || fallback;
}

function parseDate(value: unknown, fallback = new Date()): Date {
  const parsed = new Date(asText(value));
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export type BloggerSyncResult = {
  available: boolean;
  imported: number;
  updated: number;
  total: number;
  lastPublishedAt: string | null;
  error?: string;
};

export async function syncBloggerFeed(): Promise<BloggerSyncResult> {
  try {
    const response = await fetch(BLOGGER_FEED_URL, {
      headers: { Accept: "application/atom+xml, application/xml;q=0.9", "User-Agent": "RuitzoLIVE/1.0" },
    });
    if (!response.ok) throw new Error(`Blogger feed respondió HTTP ${response.status}`);
    const xml = await response.text();
    const parsed = parser.parse(xml) as { feed?: { entry?: Array<Record<string, unknown>> } };
    const entries = parsed.feed?.entry ?? [];
    if (!entries.length) throw new Error("El feed de Blogger no contiene entradas compatibles");

    const existing = await listBloggerPosts(500);
    const knownIds = new Set(existing.map((post) => post.bloggerId));
    let imported = 0;
    let updated = 0;
    let lastPublishedAt: Date | null = null;

    for (const entry of entries) {
      const bloggerId = asText(entry.id);
      const canonicalUrl = canonicalLink(entry);
      if (!bloggerId || !canonicalUrl) continue;
      const publishedAt = parseDate(entry.published);
      const sourceUpdatedAt = parseDate(entry.updated, publishedAt);
      const title = asText(entry.title) || "Entrada sin título";
      const contentHtml = sanitizeHtml(asText(entry.content) || asText(entry.summary));
      const categories = Array.isArray(entry.category)
        ? entry.category.map((category) => String((category as Record<string, unknown>)["@_term"] ?? "")).filter(Boolean)
        : [];
      const result = await upsertBloggerPost({
        bloggerId,
        canonicalUrl,
        title: title.slice(0, 500),
        slug: slugFromUrl(canonicalUrl, bloggerId),
        contentHtml,
        excerpt: asText(entry.summary).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 600) || null,
        publishedAt,
        sourceUpdatedAt,
        labelsJson: JSON.stringify(categories),
      });
      if (result) {
        if (knownIds.has(bloggerId)) updated += 1;
        else imported += 1;
      }
      if (!lastPublishedAt || publishedAt > lastPublishedAt) lastPublishedAt = publishedAt;
    }

    await updateBloggerSyncState({
      source: BLOGGER_SOURCE,
      feedUrl: BLOGGER_FEED_URL,
      lastSuccessfulSyncAt: new Date(),
      lastSeenPublishedAt: lastPublishedAt,
      lastError: null,
    });
    return { available: true, imported, updated, total: entries.length, lastPublishedAt: lastPublishedAt?.toISOString() ?? null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido al sincronizar Blogger";
    await updateBloggerSyncState({ source: BLOGGER_SOURCE, feedUrl: BLOGGER_FEED_URL, lastError: message });
    return { available: false, imported: 0, updated: 0, total: 0, lastPublishedAt: null, error: message };
  }
}

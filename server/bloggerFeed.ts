import type { Express, Request, Response } from "express";

export const BLOGGER_FEED_ORIGIN = "https://ruitzolive.blogspot.com";
export const BLOGGER_FEED_PATH = "/feeds/posts/default";
const FEED_CACHE_TTL_MS = 5 * 60 * 1000;
const FEED_TIMEOUT_MS = 10_000;

export type BloggerPost = {
  id: string;
  title: string;
  published: string;
  updated: string;
  author: string;
  url: string;
  summary: string;
  content: string;
};

type FeedCache = { key: string; expiresAt: number; xml: string; posts: BloggerPost[] };
let cache: FeedCache | null = null;
let pending: Promise<FeedCache> | null = null;

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();
}

function stripMarkup(value: string) {
  return decodeXml(value)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+([.,!?;:])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function matchTag(source: string, tag: string) {
  const match = source.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? decodeXml(match[1]) : "";
}

function matchAttribute(source: string, tag: string, attribute: string, value?: string) {
  const matches = Array.from(source.matchAll(new RegExp(`<${tag}\\b([^>]*)>`, "gi")));
  for (const match of matches) {
    const attrs = match[1] ?? "";
    const attr = attrs.match(new RegExp(`${attribute}\\s*=\\s*["']([^"']+)["']`, "i"))?.[1];
    const rel = attrs.match(/rel\s*=\s*["']([^"']+)["']/i)?.[1];
    if (attr && (!value || rel === value)) return decodeXml(attr);
  }
  return "";
}

function parseEntries(xml: string): BloggerPost[] {
  return Array.from(xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi)).map((match, index) => {
    const entry = match[1];
    const content = matchTag(entry, "content");
    const summary = matchTag(entry, "summary") || content;
    const link = matchAttribute(entry, "link", "href", "alternate") || matchAttribute(entry, "link", "href");
    return {
      id: matchTag(entry, "id") || `${link || "blogger-post"}-${index + 1}`,
      title: stripMarkup(matchTag(entry, "title")) || "Publicación sin título",
      published: matchTag(entry, "published") || matchTag(entry, "updated"),
      updated: matchTag(entry, "updated") || matchTag(entry, "published"),
      author: stripMarkup(matchTag(entry, "name")) || "RuitzoLIVE",
      url: link,
      summary: stripMarkup(summary).slice(0, 280),
      content,
    };
  }).filter(post => Boolean(post.url && post.published));
}

function feedUrl(request: Request) {
  const url = new URL(BLOGGER_FEED_PATH, BLOGGER_FEED_ORIGIN);
  url.searchParams.set("alt", "atom");
  const maxResults = Number(request.query["max-results"] ?? 100);
  const startIndex = Number(request.query["start-index"] ?? 1);
  url.searchParams.set("max-results", String(Number.isInteger(maxResults) ? Math.min(Math.max(maxResults, 1), 100) : 100));
  url.searchParams.set("start-index", String(Number.isInteger(startIndex) ? Math.max(startIndex, 1) : 1));
  return url;
}

async function loadFeed(request: Request): Promise<FeedCache> {
  const url = feedUrl(request);
  const response = await fetch(url, {
    headers: { Accept: "application/atom+xml, application/xml;q=0.9", "User-Agent": "RuitzoLIVE/1.0" },
    signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Blogger feed returned ${response.status}`);
  const xml = await response.text();
  if (!xml.includes("<feed") || !xml.includes("<entry")) throw new Error("Invalid Blogger Atom feed");
  const next = { key: url.toString(), expiresAt: Date.now() + FEED_CACHE_TTL_MS, xml, posts: parseEntries(xml) };
  cache = next;
  return next;
}

async function getFeed(request: Request) {
  const key = feedUrl(request).toString();
  if (cache && cache.key === key && cache.expiresAt > Date.now()) return cache;
  if (!pending) {
    pending = loadFeed(request).finally(() => { pending = null; });
  }
  return pending;
}

export async function getBloggerPosts(request: Request) {
  const feed = await getFeed(request);
  return { source: BLOGGER_FEED_ORIGIN, posts: feed.posts, fetchedAt: new Date().toISOString() };
}

function sendAtom(res: Response, xml: string) {
  res.status(200).set({
    "Content-Type": "application/atom+xml; charset=utf-8",
    "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
    "X-Content-Type-Options": "nosniff",
  }).send(xml);
}

export function registerBloggerFeedRoutes(app: Express) {
  const handler = async (request: Request, response: Response) => {
    try {
      const feed = await getFeed(request);
      sendAtom(response, feed.xml);
    } catch {
      response.status(502).type("text").send("Blogger feed unavailable");
    }
  };
  app.get("/feeds/posts/default", handler);
  app.get("/atom.xml", handler);
}

export function resetBloggerFeedCache() {
  cache = null;
  pending = null;
}

import { describe, expect, it } from "vitest";
import { ARCHIVE_PAGE_SIZE, filterArchivePosts, parseLabels, type ArchivePost } from "./Archive";

const posts: ArchivePost[] = [
  {
    bloggerId: "one",
    title: "Música para el verano",
    excerpt: "Una selección de canciones favoritas.",
    labelsJson: JSON.stringify(["Música", "Recomendaciones"]),
    contentHtml: "<p>Contenido</p>",
    canonicalUrl: "https://ruitzolive.blogspot.com/p/one.html",
    publishedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    bloggerId: "two",
    title: "Noticias del canal",
    excerpt: "Novedades de RuitzoLIVE.",
    labelsJson: JSON.stringify(["Noticias"]),
    contentHtml: "<p>Contenido</p>",
    canonicalUrl: "https://ruitzolive.blogspot.com/p/two.html",
    publishedAt: "2026-01-02T00:00:00.000Z",
  },
];

describe("Archive discovery filters", () => {
  it("keeps each progressive page bounded for large archives", () => {
    expect(ARCHIVE_PAGE_SIZE).toBe(12);
  });

  it("parses valid labels and safely ignores malformed label data", () => {
    expect(parseLabels('["Música", "Reels"]')).toEqual(["Música", "Reels"]);
    expect(parseLabels("not-json")).toEqual([]);
    expect(parseLabels(null)).toEqual([]);
  });

  it("searches titles, excerpts and labels without being affected by accents", () => {
    expect(filterArchivePosts(posts, "musica", "all").map(post => post.bloggerId)).toEqual(["one"]);
    expect(filterArchivePosts(posts, "novedades", "all").map(post => post.bloggerId)).toEqual(["two"]);
  });

  it("filters by a label and combines the label with the text search", () => {
    expect(filterArchivePosts(posts, "", "Noticias").map(post => post.bloggerId)).toEqual(["two"]);
    expect(filterArchivePosts(posts, "verano", "Música").map(post => post.bloggerId)).toEqual(["one"]);
    expect(filterArchivePosts(posts, "verano", "Noticias")).toEqual([]);
  });
});

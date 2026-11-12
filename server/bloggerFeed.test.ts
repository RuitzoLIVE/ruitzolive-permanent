import { beforeEach, describe, expect, it, vi } from "vitest";
import { getBloggerPosts, resetBloggerFeedCache } from "./bloggerFeed";

const atom = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <id>tag:blogger.com,1999:blog-1</id>
    <title>Entrada publicada</title>
    <published>2026-09-10T23:21:57.234Z</published>
    <updated>2026-09-11T00:00:00.000Z</updated>
    <author><name>RuitzoLIVE</name></author>
    <link rel="alternate" type="text/html" href="https://ruitzolive.blogspot.com/2026/09/entrada-publicada.html" />
    <content type="html"><![CDATA[<p>Texto <strong>público</strong>.</p>]]></content>
  </entry>
</feed>`;

function request(query: Record<string, string> = {}) {
  return { query } as never;
}

describe("Blogger Atom compatibility", () => {
  beforeEach(() => {
    resetBloggerFeedCache();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("parses only published Atom entries and preserves their original links", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(atom, { status: 200 })));
    const result = await getBloggerPosts(request());
    expect(result.posts).toHaveLength(1);
    expect(result.posts[0]).toMatchObject({
      title: "Entrada publicada",
      author: "RuitzoLIVE",
      url: "https://ruitzolive.blogspot.com/2026/09/entrada-publicada.html",
      summary: "Texto público.",
    });
  });

  it("caches the same Atom page and keeps pagination parameters isolated", async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(atom, { status: 200 })));
    vi.stubGlobal("fetch", fetchMock);
    await getBloggerPosts(request({ "max-results": "10" }));
    await getBloggerPosts(request({ "max-results": "10" }));
    await getBloggerPosts(request({ "max-results": "20" }));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("propagates an unavailable feed as an error for the public page fallback", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("offline", { status: 503 })));
    await expect(getBloggerPosts(request())).rejects.toThrow("Blogger feed returned 503");
  });
});

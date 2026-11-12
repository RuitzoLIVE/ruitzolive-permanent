import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import Blog from "./Blog";

vi.mock("@/components/SiteFooter", () => ({ default: () => <footer data-testid="site-footer" /> }));
vi.mock("@/components/BrandMark", () => ({ default: () => <span>RZ</span> }));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    blogger: {
      posts: {
        useQuery: () => ({
          isLoading: false,
          isError: false,
          data: {
            source: "https://ruitzolive.blogspot.com",
            fetchedAt: "2026-11-12T00:00:00.000Z",
            posts: [{
              id: "post-1",
              title: "Publicación de prueba",
              published: "2026-09-10T23:21:57.234Z",
              updated: "2026-09-10T23:21:57.234Z",
              author: "RuitzoLIVE",
              url: "https://ruitzolive.blogspot.com/2026/09/publicacion-de-prueba.html",
              summary: "Contenido publicado en Blogger.",
              content: "<p>Contenido publicado en Blogger.</p>",
            }],
          },
        }),
      },
    },
  },
}));

describe("Blog page", () => {
  it("renders only the public Blogger archive and preserves the original link", () => {
    const markup = renderToStaticMarkup(<Blog />);
    expect(markup).toContain("Publicación de prueba");
    expect(markup).toContain("Contenido publicado en Blogger.");
    expect(markup).toContain("https://ruitzolive.blogspot.com/2026/09/publicacion-de-prueba.html");
    expect(markup).toContain('href="/feeds/posts/default"');
    expect(markup).not.toContain("Playlist by Ruitzo");
  });
});

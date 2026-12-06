import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/const", () => ({ startLogin: vi.fn() }));
vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({ user: null, loading: false, isAuthenticated: false }),
}));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ community: { comments: { invalidate: vi.fn() } } }),
    site: { registerVisit: { useMutation: () => ({ mutate: vi.fn() }) } },
    community: {
      comments: { useQuery: () => ({ data: [], isLoading: false, isError: false }) },
      addComment: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
    },
  },
}));

import Community from "./Community";

describe("Community page", () => {
  it("renders a public conversation and asks visitors to authenticate before commenting", () => {
    const markup = renderToStaticMarkup(<Community />);

    expect(markup).toContain('id="community-main"');
    expect(markup).toContain("Todavía no hay comentarios");
    expect(markup).toContain("Inicia sesión con cualquiera de los métodos disponibles");
    expect(markup).not.toContain('id="community-comment"');
  });
});

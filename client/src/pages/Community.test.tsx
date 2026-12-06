import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/const", () => ({ startLogin: vi.fn() }));
const communityState = vi.hoisted(() => ({
  auth: { user: null as unknown, loading: false, isAuthenticated: false },
  comments: [] as Array<any>,
}));
vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => communityState.auth,
}));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ community: { comments: { invalidate: vi.fn() } } }),
    site: { registerVisit: { useMutation: () => ({ mutate: vi.fn() }) } },
    community: {
      comments: { useQuery: () => ({ data: communityState.comments, isLoading: false, isError: false }) },
      addComment: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      updateComment: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      deleteComment: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
    },
  },
}));

import Community from "./Community";

describe("Community page", () => {
  it("renders a public conversation and asks visitors to authenticate before commenting", () => {
    communityState.auth = { user: null, loading: false, isAuthenticated: false };
    communityState.comments = [];
    const markup = renderToStaticMarkup(<Community />);

    expect(markup).toContain('id="community-main"');
    expect(markup).toContain("Todavía no hay comentarios");
    expect(markup).toContain("Inicia sesión con cualquiera de los métodos disponibles");
    expect(markup).not.toContain('id="community-comment"');
  });

  it("shows edit and delete controls only for the authenticated user's own comments", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    communityState.comments = [{
      id: 7,
      body: "Mi comentario",
      createdAt: new Date("2026-12-06T10:00:00.000Z"),
      isOwner: true,
      author: { displayName: "Ruitzo", nickname: null, name: null, avatarUrl: null },
    }];
    const markup = renderToStaticMarkup(<Community />);

    expect(markup).toContain("Editar");
    expect(markup).toContain("Eliminar");
    expect(markup).toContain("Mi comentario");
  });
});

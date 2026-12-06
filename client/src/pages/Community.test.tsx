// @vitest-environment jsdom
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@/const", () => ({ startLogin: vi.fn() }));
const communityState = vi.hoisted(() => ({
  auth: { user: null as unknown, loading: false, isAuthenticated: false },
  comments: [] as Array<any>,
  identities: [] as Array<any>,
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
      sevenTvEmotes: { useQuery: () => ({ data: [{ name: "KEKW", url: "https://cdn.7tv.app/emote/example/2x.webp", animated: false }], isLoading: false, isError: false }) },
      importSevenTvSet: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      addComment: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      replyComment: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      updateComment: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      deleteComment: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
    },
    auth: { identities: { useQuery: () => ({ data: communityState.identities, isLoading: false }) } },
  },
}));

import Community from "./Community";

describe("Community page", () => {
  afterEach(() => {
    cleanup();
    localStorage.removeItem("ruitzo-community-7tv-sets");
    localStorage.removeItem("ruitzo-community-comment-mode");
    communityState.auth = { user: null, loading: false, isAuthenticated: false };
    communityState.comments = [];
    communityState.identities = [];
  });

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
      parentId: null,
      body: "Mi comentario",
      createdAt: new Date("2026-12-06T10:00:00.000Z"),
      isOwner: true,
      author: { displayName: "Ruitzo", nickname: null, name: null, avatarUrl: null },
    }];
    const markup = renderToStaticMarkup(<Community />);

    expect(markup).toContain('aria-label="Opciones del comentario de Ruitzo"');
    expect(markup).toContain("Mi comentario");
  });

  it("opens the floating menu with reply and owner actions", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    communityState.comments = [{ id: 7, parentId: null, body: "Mi comentario", createdAt: new Date(), isOwner: true, author: { displayName: "Ruitzo", nickname: null, name: null, avatarUrl: null } }];
    render(<Community />);

    fireEvent.click(screen.getByRole("button", { name: /opciones del comentario/i }));
    expect(screen.getByRole("button", { name: "Responder" })).toBeTruthy();
    expect(screen.queryByRole("menuitem", { name: "Responder" })).toBeNull();
    expect(screen.getByRole("menuitem", { name: "Editar" })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Eliminar" })).toBeTruthy();
  });

  it("renders replies inside their parent thread", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    communityState.comments = [
      { id: 7, parentId: null, body: "Comentario principal", createdAt: new Date(), isOwner: true, author: { displayName: "Ruitzo", nickname: null, name: null, avatarUrl: null } },
      { id: 8, parentId: 7, body: "Respuesta anidada", createdAt: new Date(), isOwner: false, author: { displayName: "Otra persona", nickname: null, name: null, avatarUrl: null } },
    ];
    const markup = renderToStaticMarkup(<Community />);

    expect(markup).toContain("Comentario principal");
    expect(markup).toContain("Respuesta anidada");
    expect(markup).toContain("community-comment--reply");

    expect(markup).toContain('aria-label="1 respuesta"');
    expect(markup).toContain("1 respuesta");
  });

  it("expands and collapses replies independently for each thread", () => {
    communityState.auth = { user: null, loading: false, isAuthenticated: false };
    communityState.comments = [
      { id: 7, parentId: null, body: "Comentario principal", createdAt: new Date(), isOwner: false, author: { displayName: "Ruitzo", nickname: null, name: null, avatarUrl: null } },
      { id: 8, parentId: 7, body: "Respuesta anidada", createdAt: new Date(), isOwner: false, author: { displayName: "Otra persona", nickname: null, name: null, avatarUrl: null } },
    ];
    render(<Community />);

    expect(screen.getByText("Respuesta anidada")).toBeTruthy();
    const collapseButton = screen.getByRole("button", { name: "Ocultar respuestas" });
    expect(collapseButton.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(collapseButton);
    expect(screen.queryByText("Respuesta anidada")).toBeNull();
    const expandButton = screen.getByRole("button", { name: "Mostrar respuestas" });
    expect(expandButton.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(expandButton);
    expect(screen.getByText("Respuesta anidada")).toBeTruthy();
  });

  it("offers emojis and 7TV emotes and renders a 7TV token as an image", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    communityState.comments = [{ id: 7, parentId: null, body: "Buen stream :KEKW:", createdAt: new Date(), isOwner: true, author: { displayName: "Ruitzo", nickname: null, name: null, avatarUrl: null } }];
    render(<Community />);

    fireEvent.click(screen.getByRole("button", { name: /emojis/i }));
    expect(screen.getByRole("button", { name: "Insertar 🔥" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Insertar 🔥" }));

    fireEvent.click(screen.getByRole("button", { name: "7TV Emotes" }));
    expect(screen.getByRole("button", { name: "Insertar emote KEKW" })).toBeTruthy();
    expect(screen.getByTitle("Emote 7TV: KEKW")).toBeTruthy();
  });

  it("allows adding and removing a public 7TV emote set by ID or link", () => {
    render(<Community />);
    const setId = "01FDSMJ8MG0005Y8ZGBVC26NJ6";
    fireEvent.change(screen.getByLabelText("ID o enlace del conjunto 7TV"), { target: { value: `https://7tv.app/emote-sets/${setId}` } });
    fireEvent.click(screen.getByRole("button", { name: "Añadir" }));
    expect(screen.getByText(setId)).toBeTruthy();
    expect(JSON.parse(localStorage.getItem("ruitzo-community-7tv-sets") ?? "[]")).toContain(setId);

    fireEvent.click(screen.getByRole("button", { name: `Quitar conjunto ${setId}` }));
    expect(screen.queryByText(setId)).toBeNull();
  });

  it("shows automatic import options for linked Twitch and Kick accounts", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    communityState.identities = [{ provider: "twitch" }, { provider: "kick" }];
    render(<Community />);

    expect(screen.getByRole("button", { name: "Twitch" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Kick" })).toBeTruthy();
  });

  it("keeps site comments as the default and can switch to Disqus without showing the site composer", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    render(<Community />);

    expect(screen.getByRole("button", { name: "Comentarios del sitio" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByLabelText("Comentario")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Disqus" }));
    expect(screen.getByRole("button", { name: "Disqus" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByLabelText("Comentario")).toBeNull();
    expect(screen.getByText(/Disqus está listo para configurarse|Cargando comentarios de Disqus/)).toBeTruthy();
    expect(localStorage.getItem("ruitzo-community-comment-mode")).toBe("disqus");
  });

  it("restores the persisted comment provider on a later visit", () => {
    localStorage.setItem("ruitzo-community-comment-mode", "disqus");
    render(<Community />);

    expect(screen.getByRole("button", { name: "Disqus" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(/Disqus está listo para configurarse|Cargando comentarios de Disqus/)).toBeTruthy();
  });

  it("can switch to Remark42 without showing the site composer and persists the choice", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    render(<Community />);

    fireEvent.click(screen.getByRole("button", { name: "Remark42" }));
    expect(screen.getByRole("button", { name: "Remark42" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByLabelText("Comentario")).toBeNull();
    expect(screen.getByText(/Remark42 está preparado para conectarse|Cargando comentarios de Remark42/)).toBeTruthy();
    expect(localStorage.getItem("ruitzo-community-comment-mode")).toBe("remark42");
  });

  it("restores Remark42 as the persisted provider", () => {
    localStorage.setItem("ruitzo-community-comment-mode", "remark42");
    render(<Community />);

    expect(screen.getByRole("button", { name: "Remark42" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(/Remark42 está preparado para conectarse|Cargando comentarios de Remark42/)).toBeTruthy();
  });
});

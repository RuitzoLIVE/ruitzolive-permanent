// @vitest-environment jsdom
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const communityState = vi.hoisted(() => ({
  auth: { user: null as unknown, loading: false, isAuthenticated: false },
  comments: [] as Array<any>,
  identities: [] as Array<any>,
}));
const gifMutationState = vi.hoisted(() => ({ add: vi.fn(), reply: vi.fn(), update: vi.fn() }));
const sampleGif = {
  id: "gif-1",
  provider: "giphy" as const,
  title: "Celebración",
  previewUrl: "https://media.giphy.com/media/gif-1/200w.gif",
  mediaUrl: "https://media.giphy.com/media/gif-1/giphy.gif",
  attributionUrl: "https://giphy.com/gifs/gif-1",
};
vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => communityState.auth,
}));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ community: { comments: { invalidate: vi.fn() }, notifications: { invalidate: vi.fn() } } }),
    site: { registerVisit: { useMutation: () => ({ mutate: vi.fn() }) } },
    community: {
      comments: { useQuery: () => ({ data: communityState.comments, isLoading: false, isError: false }) },
      notifications: { useQuery: () => ({ data: [], isLoading: false, isError: false }) },
      markNotificationRead: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      markNotificationsRead: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      react: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      vote: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      report: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      sevenTvEmotes: { useQuery: () => ({ data: [{ name: "KEKW", url: "https://cdn.7tv.app/emote/example/2x.webp", animated: false }], isLoading: false, isError: false }) },
      importSevenTvSet: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      importChannelEmotes: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      addComment: { useMutation: () => ({ mutate: gifMutationState.add, isPending: false }) },
      replyComment: { useMutation: () => ({ mutate: gifMutationState.reply, isPending: false }) },
      updateComment: { useMutation: () => ({ mutate: gifMutationState.update, isPending: false }) },
      deleteComment: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
    },
    auth: { identities: { useQuery: () => ({ data: communityState.identities, isLoading: false }) } },
  },
}));
vi.mock("@/lib/gifSearch", () => ({ searchGifs: vi.fn(async () => [sampleGif]) }));

import Community from "./Community";

describe("Community page", () => {
  afterEach(() => {
    cleanup();
    localStorage.removeItem("ruitzo-community-7tv-sets");
    localStorage.removeItem("ruitzo-community-recent-emotes");
    localStorage.removeItem("ruitzo-community-comment-mode");
    communityState.auth = { user: null, loading: false, isAuthenticated: false };
    communityState.comments = [];
    communityState.identities = [];
    gifMutationState.add.mockReset();
    gifMutationState.reply.mockReset();
    gifMutationState.update.mockReset();
  });

  it("renders a public conversation and asks visitors to authenticate before commenting", () => {
    communityState.auth = { user: null, loading: false, isAuthenticated: false };
    communityState.comments = [];
    const markup = renderToStaticMarkup(<Community />);

    expect(markup).toContain('id="community-main"');
    expect(markup).toContain("Todavía no hay comentarios");
    expect(markup).toContain("Inicia sesión con cualquiera de los métodos disponibles");
    expect(markup).toContain('href="/login"');
    expect(markup).not.toContain('id="community-comment"');
  });

  it("muestra los controles de emotes y subida antes del campo de texto", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    const markup = renderToStaticMarkup(<Community />);

    expect(markup.indexOf('class="community-composer-tools"')).toBeLessThan(markup.indexOf('id="community-comment"'));
    expect(markup).toContain("Subir archivo");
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

  it("muestra el avatar sincronizado del autor y usa un fallback si la imagen falla", () => {
    communityState.comments = [{
      id: 9,
      parentId: null,
      body: "Comentario con avatar",
      createdAt: new Date(),
      isOwner: false,
      author: { displayName: "Otra persona", nickname: null, name: null, avatarUrl: "https://cdn.example/avatar.png" },
    }];
    const { container } = render(<Community />);
    const avatar = container.querySelector('.community-comment__avatar img[src="https://cdn.example/avatar.png"]');

    expect(avatar).toBeTruthy();
    expect(avatar?.getAttribute("alt")).toBe("Avatar de Otra persona");

    fireEvent.error(avatar!);
    expect(container.querySelector('.community-comment__avatar img')).toBeNull();
    expect(container.querySelector('.community-comment__avatar svg')).toBeTruthy();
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

    fireEvent.click(screen.getByRole("button", { name: "Emotes" }));
    expect(screen.getByRole("button", { name: "Insertar emote KEKW" })).toBeTruthy();
    expect(screen.getByTitle("Emote 7TV: KEKW")).toBeTruthy();
  });

  it("renderiza marcas locales estables para 7TV, BetterTTV y FrankerFaceZ", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    render(<Community />);

    fireEvent.click(screen.getByRole("button", { name: "Emotes" }));
    expect(document.querySelectorAll(".community-provider-mark")).toHaveLength(3);
    expect(document.querySelector('img[src="/manus-storage/public/7tv_734d1bd8.svg"]')).toBeTruthy();
    expect(document.querySelector('img[src="/manus-storage/public/bttv_79c68bd5.png"]')).toBeTruthy();
    expect(document.querySelector('img[src="/manus-storage/public/ffz_f29d6afd.png"]')).toBeTruthy();
    expect(document.body.innerHTML).not.toContain("favicon.ico");
  });

  it("guarda los emotes usados y los muestra en la pestaña Recientes", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    render(<Community />);

    fireEvent.click(screen.getByRole("button", { name: "Emotes" }));
    fireEvent.click(screen.getByRole("tab", { name: "7TV" }));
    fireEvent.click(screen.getByRole("button", { name: "Insertar emote KEKW" }));
    expect(JSON.parse(localStorage.getItem("ruitzo-community-recent-emotes") ?? "[]")[0]).toMatchObject({ name: "KEKW", url: "https://cdn.7tv.app/emote/example/2x.webp" });

    fireEvent.click(screen.getByRole("tab", { name: "Recientes" }));
    expect(screen.getByRole("button", { name: "Insertar emote KEKW" })).toBeTruthy();
    expect(screen.getByText("KEKW")).toBeTruthy();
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
    expect(screen.getByRole("button", { name: "BTTV · Twitch" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "FFZ · Twitch" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "FFZ · Kick" })).toBeTruthy();
  });

  it("mantiene únicamente los comentarios propios y permite ordenar el feed", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    communityState.comments = [{ id: 7, parentId: null, body: "Mi comentario", createdAt: new Date(), isOwner: true, replyCount: 0, voteScore: 2, myVote: 1, reactionCounts: { "🔥": 2 }, myReactions: ["🔥"], author: { displayName: "Ruitzo", nickname: null, name: null, avatarUrl: null } }];
    render(<Community />);
    expect(screen.getByRole("combobox", { name: "Ordenar conversación" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Me gusta el comentario 7$/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /reaccionar con 🔥/i })).toBeTruthy();
    expect(screen.queryByText("Disqus")).toBeNull();
    expect(screen.queryByText("Remark42")).toBeNull();
  });

  it("muestra el enlace directo estable del comentario", () => {
    communityState.comments = [{ id: 12, parentId: null, body: "Enlace", createdAt: new Date(), isOwner: false, replyCount: 0, voteScore: 0, myVote: 0, reactionCounts: {}, myReactions: [], author: { displayName: "Ruitzo", nickname: null, name: null, avatarUrl: null } }];
    const markup = renderToStaticMarkup(<Community />);
    expect(markup).toContain('id="comment-12"');
    expect(markup).toContain("Copiar enlace al comentario 12");
  });

  it("selecciona un GIF y lo envía junto con el comentario", async () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    render(<Community />);
    fireEvent.click(screen.getByRole("button", { name: "GIFs" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Celebración" })).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Celebración" }));
    expect(screen.getByText("GIPHY")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Publicar comentario" }));
    expect(gifMutationState.add).toHaveBeenCalledWith({ body: "", gif: sampleGif });
  });

  it("renderiza el GIF guardado con atribución y permite editarlo", () => {
    communityState.auth = { user: { openId: "user-1" }, loading: false, isAuthenticated: true };
    communityState.comments = [{ id: 7, parentId: null, body: "", gif: sampleGif, createdAt: new Date(), isOwner: true, author: { displayName: "Ruitzo", nickname: null, name: null, avatarUrl: null } }];
    const { container } = render(<Community />);
    expect(container.querySelector('img[alt="Celebración"]')).toBeTruthy();
    expect(screen.getByRole("link", { name: /abrir gif de giphy/i }).getAttribute("href")).toBe(sampleGif.attributionUrl);
    fireEvent.click(screen.getByRole("button", { name: /opciones del comentario/i }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Editar" }));
    expect(screen.getByRole("button", { name: "Quitar GIF" })).toBeTruthy();
  });

});

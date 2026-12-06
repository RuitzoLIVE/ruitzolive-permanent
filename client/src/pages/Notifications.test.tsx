// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const notificationState = vi.hoisted(() => ({
  auth: { user: { openId: "user-1" }, loading: false, isAuthenticated: true },
  notifications: [
    { id: 1, commentId: 7, type: "reply" as const, bodyPreview: "Una respuesta útil", readAt: null, createdAt: new Date("2026-12-06T10:00:00.000Z"), actor: { nickname: "ana", displayName: null, name: null } },
    { id: 2, commentId: 8, type: "mention" as const, bodyPreview: "@ruitzolive mira esto", readAt: new Date("2026-12-06T09:00:00.000Z"), createdAt: new Date("2026-12-06T09:00:00.000Z"), actor: { nickname: null, displayName: "Beto", name: null } },
  ],
  markOne: vi.fn(),
  markAll: vi.fn(),
}));

vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: () => notificationState.auth }));
vi.mock("@/components/SiteFooter", () => ({ default: () => <footer /> }));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ community: { notifications: { invalidate: vi.fn() } } }),
    community: {
      notifications: { useQuery: () => ({ data: notificationState.notifications, isLoading: false, isError: false }) },
      markNotificationRead: { useMutation: () => ({ mutate: notificationState.markOne, isPending: false }) },
      markNotificationsRead: { useMutation: () => ({ mutate: notificationState.markAll, isPending: false }) },
    },
  },
}));

import Notifications from "./Notifications";

describe("Notifications page", () => {
  afterEach(() => {
    cleanup();
    notificationState.markOne.mockClear();
    notificationState.markAll.mockClear();
  });

  it("muestra avisos y filtra solo los no leídos", () => {
    render(<Notifications />);
    expect(screen.getByText("ana respondió a tu comentario")).toBeTruthy();
    expect(screen.getByText("Beto te mencionó en un comentario")).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: /No leídas/ }));
    expect(screen.getByText("ana respondió a tu comentario")).toBeTruthy();
    expect(screen.queryByText("Beto te mencionó en un comentario")).toBeNull();
  });

  it("marca únicamente el aviso que se solicita y conserva la acción global separada", () => {
    render(<Notifications />);
    fireEvent.click(screen.getByRole("button", { name: /Marcar como leída/ }));
    expect(notificationState.markOne).toHaveBeenCalledWith({ id: 1 });
    fireEvent.click(screen.getByRole("button", { name: /Marcar todas como leídas/ }));
    expect(notificationState.markAll).toHaveBeenCalledWith();
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function contextFor(openId = "user-1") {
  const user: AuthenticatedUser = {
    id: 7,
    openId,
    name: "Usuario de prueba",
    email: "test@example.com",
    loginMethod: "google",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  } as TrpcContext;
}

describe("community notification read state", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("marks only the requested notification for the authenticated recipient", async () => {
    const mark = vi.spyOn(db, "markCommunityNotificationRead").mockResolvedValue({ success: true });
    const result = await appRouter.createCaller(contextFor("recipient-a")).community.markNotificationRead({ id: 17 });

    expect(result).toEqual({ success: true });
    expect(mark).toHaveBeenCalledWith("recipient-a", 17);
  });

  it("keeps the global action available as a separate operation", async () => {
    const markAll = vi.spyOn(db, "markCommunityNotificationsRead").mockResolvedValue({ success: true });
    const result = await appRouter.createCaller(contextFor("recipient-a")).community.markNotificationsRead();

    expect(result).toEqual({ success: true });
    expect(markAll).toHaveBeenCalledWith("recipient-a");
  });

  it("rejects invalid notification IDs before reaching the database", async () => {
    const mark = vi.spyOn(db, "markCommunityNotificationRead").mockResolvedValue({ success: true });
    await expect(appRouter.createCaller(contextFor()).community.markNotificationRead({ id: 0 })).rejects.toBeTruthy();
    expect(mark).not.toHaveBeenCalled();
  });
});

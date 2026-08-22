import { beforeEach, describe, expect, it, vi } from "vitest";

const { authenticateRequest, getBloggerSyncStateByTaskUid, syncBloggerFeed } = vi.hoisted(() => ({
  authenticateRequest: vi.fn(),
  getBloggerSyncStateByTaskUid: vi.fn(),
  syncBloggerFeed: vi.fn(),
}));

vi.mock("./_core/sdk", () => ({ sdk: { authenticateRequest } }));
vi.mock("./db", () => ({ getBloggerSyncStateByTaskUid }));
vi.mock("./bloggerSync", () => ({ BLOGGER_SOURCE: "ruitzolive-blogger", syncBloggerFeed }));

import { bloggerScheduledSyncHandler } from "./bloggerScheduled";

function responseMock() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
}

describe("bloggerScheduledSyncHandler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    syncBloggerFeed.mockResolvedValue({ imported: 2, updated: 1, skipped: 0 });
  });

  it("rechaza solicitudes que no son cron", async () => {
    authenticateRequest.mockResolvedValue({ isCron: false, taskUid: null });
    const res = responseMock();

    await bloggerScheduledSyncHandler({ originalUrl: "/api/cron/blogger" } as never, res as never);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: "cron-only" });
    expect(getBloggerSyncStateByTaskUid).not.toHaveBeenCalled();
    expect(syncBloggerFeed).not.toHaveBeenCalled();
  });

  it("no ejecuta un task UID cron que no pertenece al estado Blogger", async () => {
    authenticateRequest.mockResolvedValue({ isCron: true, taskUid: "orphan-task" });
    getBloggerSyncStateByTaskUid.mockResolvedValue(undefined);
    const res = responseMock();

    await bloggerScheduledSyncHandler({ originalUrl: "/api/cron/blogger" } as never, res as never);

    expect(getBloggerSyncStateByTaskUid).toHaveBeenCalledWith("orphan-task");
    expect(syncBloggerFeed).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ ok: true, skipped: "orphan", taskUid: "orphan-task" }));
  });

  it("sincroniza solo cuando el task UID está registrado para Blogger", async () => {
    authenticateRequest.mockResolvedValue({ isCron: true, taskUid: "blogger-task" });
    getBloggerSyncStateByTaskUid.mockResolvedValue({ source: "ruitzolive-blogger", scheduleCronTaskUid: "blogger-task" });
    const res = responseMock();

    await bloggerScheduledSyncHandler({ originalUrl: "/api/cron/blogger" } as never, res as never);

    expect(syncBloggerFeed).toHaveBeenCalledOnce();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ ok: true, taskUid: "blogger-task", imported: 2, updated: 1 }));
  });
});

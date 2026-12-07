import { beforeEach, describe, expect, it, vi } from "vitest";

const { authenticateRequest, getUserByOpenId, upsertUser } = vi.hoisted(() => ({
  authenticateRequest: vi.fn(),
  getUserByOpenId: vi.fn(),
  upsertUser: vi.fn(),
}));

vi.mock("./_core/sdk", () => ({ sdk: { authenticateRequest } }));
vi.mock("./db", () => ({ getUserByOpenId, upsertUser }));

import { createContext } from "./_core/context";

const auth0User = {
  id: 42,
  openId: "auth0_abc",
  name: "Ruitzo Auth0",
  displayName: null,
  nickname: null,
  email: "auth0@example.test",
  loginMethod: "auth0",
  avatarUrl: null,
  avatarKey: null,
  avatarSource: null,
  discordAvatarDecorationEnabled: true,
  bannerUrl: null,
  bannerKey: null,
  role: "user",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

function requestWithOidc(user?: Record<string, unknown>) {
  return {
    oidc: {
      isAuthenticated: () => Boolean(user),
      user,
    },
  } as any;
}

describe("Auth0 tRPC context", () => {
  beforeEach(() => {
    authenticateRequest.mockReset();
    getUserByOpenId.mockReset();
    upsertUser.mockReset();
  });

  it("synchronizes an Auth0 subject into a stable local user", async () => {
    authenticateRequest.mockRejectedValue(new Error("no local session"));
    upsertUser.mockResolvedValue(undefined);
    getUserByOpenId.mockResolvedValue(auth0User);

    const context = await createContext({
      req: requestWithOidc({
        sub: "spotify|owner-123",
        name: "Ruitzo Auth0",
        email: "auth0@example.test",
      }),
      res: {} as any,
    });

    expect(context.user).toEqual(auth0User);
    expect(upsertUser).toHaveBeenCalledWith(expect.objectContaining({
      openId: expect.stringMatching(/^auth0_[a-f0-9]{58}$/),
      loginMethod: "auth0",
      email: "auth0@example.test",
    }));
  });

  it("keeps the existing local session as the source of truth", async () => {
    const localUser = { ...auth0User, openId: "manus-user" };
    authenticateRequest.mockResolvedValue(localUser);

    const context = await createContext({
      req: requestWithOidc({ sub: "spotify|should-not-sync" }),
      res: {} as any,
    });

    expect(context.user).toEqual(localUser);
    expect(upsertUser).not.toHaveBeenCalled();
  });
});

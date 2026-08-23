import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { useAuthMock, identitiesQueryMock, unlinkMutationMock } = vi.hoisted(() => ({
  useAuthMock: vi.fn(),
  identitiesQueryMock: vi.fn(),
  unlinkMutationMock: vi.fn(),
}));

vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: useAuthMock }));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    auth: {
      identities: { useQuery: identitiesQueryMock },
      unlinkIdentity: { useMutation: unlinkMutationMock },
    },
  },
}));
vi.mock("@/components/SiteFooter", () => ({ default: () => <footer /> }));
vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => <a href={href} {...props}>{children}</a>,
  useLocation: () => ["/cuenta", vi.fn()],
}));

import Account from "./Account";

describe("Account page", () => {
  beforeEach(() => {
    useAuthMock.mockReturnValue({
      user: { name: "RuitzoLIVE", email: "user@example.com", loginMethod: "google" },
      loading: false,
      logout: vi.fn(),
    });
    identitiesQueryMock.mockReturnValue({ data: [], refetch: vi.fn() });
    unlinkMutationMock.mockReturnValue({ isPending: false, mutateAsync: vi.fn() });
  });

  it("renders the protected account page with the active provider", () => {
    const html = renderToStaticMarkup(<Account />);
    expect(html).toContain("Tu");
    expect(html).toContain("RuitzoLIVE");
    expect(html).toContain("Google");
    expect(html).toContain("Vincular X");
    expect(html).toContain("/api/auth/x/start?mode=link");
  });

  it("keeps account management available for an X-authenticated profile", () => {
    useAuthMock.mockReturnValue({ user: { name: "RuitzoLIVE", loginMethod: "x" }, loading: false, logout: vi.fn() });
    identitiesQueryMock.mockReturnValue({ data: [{ provider: "x" }], refetch: vi.fn() });
    const html = renderToStaticMarkup(<Account />);
    expect(html).toContain("X");
    expect(html).toContain("Cuenta de X vinculada");
    expect(html).toContain("Desvincular");
  });
});

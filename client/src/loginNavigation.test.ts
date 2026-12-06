// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { navigateToLogin } from "./const";

describe("navigateToLogin", () => {
  afterEach(() => {
    vi.useRealTimers();
    document.documentElement.classList.remove("is-login-transitioning");
    vi.restoreAllMocks();
  });

  it("shows the transition layer before navigating after the animation window", () => {
    vi.useFakeTimers();
    const navigate = vi.fn();
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);

    navigateToLogin(navigate);

    expect(document.documentElement.classList.contains("is-login-transitioning")).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
    vi.advanceTimersByTime(180);
    expect(navigate).toHaveBeenCalledWith("/login");
  });

  it("navigates immediately when reduced motion is preferred", () => {
    vi.useFakeTimers();
    const navigate = vi.fn();
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);

    navigateToLogin(navigate);

    vi.runOnlyPendingTimers();
    expect(navigate).toHaveBeenCalledWith("/login");
  });
});

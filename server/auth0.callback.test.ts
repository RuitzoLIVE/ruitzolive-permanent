import { describe, expect, it } from "vitest";
import {
  AUTH0_SUCCESS_RETURN_TO,
  getAuth0CallbackErrorRedirect,
} from "./_core/auth0Feedback";

describe("Auth0 callback public states", () => {
  it("uses the login success state as the callback return target", () => {
    expect(AUTH0_SUCCESS_RETURN_TO).toBe("/login?auth=auth0&authProcessing=1");
  });

  it("maps an Auth0 access denial to a cancellation state", () => {
    expect(
      getAuth0CallbackErrorRedirect({
        error: "access_denied",
        error_description: "private provider detail must not be exposed",
      }),
    ).toBe("/login?authError=auth0_access_denied&authProcessing=1");
  });

  it("maps any other callback failure to a generic safe state", () => {
    expect(
      getAuth0CallbackErrorRedirect({
        error: "invalid_grant",
        error_description: "private provider detail must not be exposed",
        access_token: "never-copy-this-value",
      }),
    ).toBe("/login?authError=auth0_callback_failed&authProcessing=1");
  });
});

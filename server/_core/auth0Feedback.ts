export const AUTH0_SUCCESS_RETURN_TO = "/login?auth=auth0&authProcessing=1";
export const AUTH0_CALLBACK_PATH = "/api/auth/auth0/callback";

/**
 * Auth0 requires the callback URL in both the authorization request and the
 * token/ID-token validation step. Keep construction in one place so a trailing
 * slash in PUBLIC_APP_URL cannot produce a different registered URL.
 */
export function getAuth0CallbackUrl(publicAppUrl: string): string {
  return new URL(AUTH0_CALLBACK_PATH, `${publicAppUrl.replace(/\/+$/, "")}/`).toString();
}

const AUTH0_CALLBACK_FAILED_REDIRECT = "/login?authError=auth0_callback_failed&authProcessing=1";
const AUTH0_ACCESS_DENIED_REDIRECT = "/login?authError=auth0_access_denied&authProcessing=1";

type Auth0ErrorShape = {
  error?: unknown;
};

function isAuth0ErrorShape(error: unknown): error is Auth0ErrorShape {
  return typeof error === "object" && error !== null;
}

/**
 * Converts an internal OIDC callback error into one of the two public states
 * understood by Login.tsx. No provider message, description, token or stack is
 * copied into the redirect URL.
 */
export function getAuth0CallbackErrorRedirect(error: unknown): string {
  if (isAuth0ErrorShape(error) && error.error === "access_denied") {
    return AUTH0_ACCESS_DENIED_REDIRECT;
  }
  return AUTH0_CALLBACK_FAILED_REDIRECT;
}

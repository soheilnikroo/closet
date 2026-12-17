import { isStuckOAuthSignUp } from "@/features/auth-gate/is-empty-signup-continue.js";
import type { ClerkClient } from "@/features/auth-gate/reset-clerk-auth-attempts.types.js";
import {
  SIGN_IN_PATH,
  SIGN_UP_CONTINUE_PATH,
  SIGN_UP_PATH,
} from "@/features/auth-gate/sso-callback-panel.constants.js";
import type { CallbackOutcome } from "@/features/auth-gate/sso-callback-panel.types.js";

/**
 * One in-flight callback per URL. Strict Mode remounts share this promise so
 * the second mount is not left on the spinner after the first call is dropped.
 */
const callbackByUrl = new Map<string, Promise<CallbackOutcome>>();

export function runRedirectCallback(
  clerk: ClerkClient,
  fallbackRedirectUrl: string,
): Promise<CallbackOutcome> {
  const key = window.location.href;
  const existing = callbackByUrl.get(key);
  if (existing) {
    return existing;
  }

  const pending = clerk
    .handleRedirectCallback({
      signInUrl: SIGN_IN_PATH,
      signUpUrl: SIGN_UP_PATH,
      continueSignUpUrl: SIGN_UP_CONTINUE_PATH,
      signInFallbackRedirectUrl: fallbackRedirectUrl,
      signUpFallbackRedirectUrl: fallbackRedirectUrl,
    })
    .then((): CallbackOutcome => {
      if (clerk.user) {
        return "signed-in";
      }
      const signUp = clerk.client?.signUp;
      if (signUp?.status !== "missing_requirements") {
        return "idle";
      }
      if (isStuckOAuthSignUp(signUp)) {
        return "config-blocked";
      }
      return "continue";
    })
    .catch((): CallbackOutcome => "failed");

  callbackByUrl.set(key, pending);
  return pending;
}

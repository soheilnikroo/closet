import type {
  SessionActivator,
  SignUpReader,
  CompleteStuckSignUpResult,
} from "@/features/auth-gate/complete-stuck-signup.types.js";
import { withTimeout } from "@/features/auth-gate/complete-stuck-signup.utils.js";

const COMPLETE_TIMEOUT_MS = 4_000;

// Only resume a session Clerk has completed. Consent belongs in the signup UI.
export async function completeStuckSignUp(
  clerk: SessionActivator,
  signUp: SignUpReader,
): Promise<CompleteStuckSignUpResult> {
  try {
    const updated = await withTimeout(signUp.reload(), COMPLETE_TIMEOUT_MS);

    if (updated.status === "complete" && updated.createdSessionId) {
      await withTimeout(
        clerk.setActive({ session: updated.createdSessionId }),
        COMPLETE_TIMEOUT_MS,
      );
      return { ok: true, sessionId: updated.createdSessionId };
    }

    return { ok: false, reason: "still_incomplete" };
  } catch (error) {
    if (error instanceof Error && error.message === "timeout") {
      return { ok: false, reason: "timeout" };
    }
    return { ok: false, reason: "error" };
  }
}

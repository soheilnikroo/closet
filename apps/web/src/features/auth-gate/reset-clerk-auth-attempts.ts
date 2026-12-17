import type { ClerkClient } from "@/features/auth-gate/reset-clerk-auth-attempts.types.js";

/** Drop a stuck OAuth sign-up / sign-in so email+password can start clean. */
export async function resetClerkAuthAttempts(clerk: ClerkClient): Promise<void> {
  try {
    await clerk.client.signUp.create({});
  } catch {
    // Ignore — may already be empty or mid-flight.
  }
  try {
    await clerk.client.signIn.create({});
  } catch {
    // Ignore — may already be empty or mid-flight.
  }
}

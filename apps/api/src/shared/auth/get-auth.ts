import { readUserId } from "@/shared/auth/get-auth.utils.js";

/**
 * Clerk's Fastify plugin sets `request.auth` to an object (`toAuth()`).
 * Older call sites used a function. Both shapes carry `userId`.
 */
export function getAuthFromRequest(request: object): { userId: string | null } {
  const authValue: unknown = "auth" in request ? request.auth : undefined;

  if (typeof authValue === "function") {
    return readUserId(authValue.call(request)) ?? { userId: null };
  }

  return readUserId(authValue) ?? { userId: null };
}

export type { AuthGetter } from "@/shared/auth/get-auth.types.js";

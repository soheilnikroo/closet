import type { Env } from "@/shared/config/index.js";

export function hasRealClerkKeys(env: Env): boolean {
  const publishable = env.CLERK_PUBLISHABLE_KEY;
  const secret = env.CLERK_SECRET_KEY;
  if (publishable.includes("replace_me") || secret.includes("replace_me")) {
    return false;
  }
  return publishable.startsWith("pk_") && secret.startsWith("sk_");
}

export function usesMockAuth(env: Env): boolean {
  if (env.NODE_ENV === "production") {
    return false;
  }
  if (env.AUTH_PROVIDER) {
    return env.AUTH_PROVIDER === "mock";
  }
  return !hasRealClerkKeys(env);
}

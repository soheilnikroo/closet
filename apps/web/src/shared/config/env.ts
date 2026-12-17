import { z } from "zod";

import type { WebEnv } from "@/shared/config/env.types.js";

export const webEnvSchema = z.object({
  VITE_CLERK_PUBLISHABLE_KEY: z.string().min(1),
  /** Empty string = same-origin (Vite `/v1` proxy in dev). Otherwise absolute API URL. */
  VITE_API_BASE_URL: z.union([z.literal(""), z.string().url()]),
});

export function getWebEnv(source: Record<string, string | undefined> = import.meta.env): WebEnv {
  const parsed = webEnvSchema.safeParse({
    VITE_CLERK_PUBLISHABLE_KEY: source["VITE_CLERK_PUBLISHABLE_KEY"],
    VITE_API_BASE_URL: source["VITE_API_BASE_URL"] ?? "",
  });

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid web environment: ${details}`);
  }

  return parsed.data;
}

export function getOptionalClerkPublishableKey(): string | null {
  const value = import.meta.env["VITE_CLERK_PUBLISHABLE_KEY"];
  if (typeof value === "string" && value.length > 0) {
    return value;
  }
  return null;
}

/**
 * API origin for fetch. Prefer empty (same-origin) in local Vite so `/v1` hits the
 * proxy and avoids CORS / localhost vs 127.0.0.1 mismatches.
 */
export function getApiBaseUrl(): string {
  const value = import.meta.env["VITE_API_BASE_URL"];
  if (typeof value === "string") {
    return value;
  }
  return "";
}

export type { WebEnv } from "@/shared/config/env.types.js";

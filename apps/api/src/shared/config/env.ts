import { z } from "zod";

import type { Env } from "@/shared/config/env.types.js";

export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_HOST: z.string().default("0.0.0.0"),
  API_PORT: z.coerce.number().int().positive().default(8080),
  DATABASE_URL: z.string().min(1),
  WEB_ORIGIN: z.string().url(),
  CLERK_PUBLISHABLE_KEY: z.string().min(1).default("pk_test_replace_me"),
  CLERK_SECRET_KEY: z.string().min(1).default("sk_test_replace_me"),
  LOCAL_STORAGE_DIR: z.string().default(".data/storage"),
  AUTH_PROVIDER: z.enum(["mock", "clerk"]).optional(),
  TRYON_PROVIDER: z.literal("mock").optional(),
  AI_PROVIDER: z.enum(["mock", "openai", "avalai"]).optional(),
  AVALAI_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_BASE_URL: z.string().url().optional(),
  OPENAI_VISION_MODEL: z.string().default("gpt-4o-mini"),
  OPENAI_CHAT_MODEL: z.string().default("gpt-4o-mini"),
  WEATHER_PROVIDER: z.enum(["open-meteo", "mock"]).default("open-meteo"),
  S3_ENDPOINT: z.string().url().optional(),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  S3_REGION: z.string().default("us-east-1"),
});

export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const parsed = envSchema.safeParse(source);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  return parsed.data;
}

export function hasOpenAiKey(env: Env): boolean {
  const key = env.AI_PROVIDER === "avalai" ? env.AVALAI_API_KEY : env.OPENAI_API_KEY;
  return Boolean(key && key.length > 8);
}

export function hasS3Config(env: Env): boolean {
  const destination = env.S3_ENDPOINT && env.S3_BUCKET;
  const credentials = env.S3_ACCESS_KEY && env.S3_SECRET_KEY;
  return Boolean(destination && credentials);
}

export type { Env } from "@/shared/config/env.types.js";

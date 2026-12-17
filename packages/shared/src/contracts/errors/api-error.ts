import { z } from "zod";

export const apiErrorCodeSchema = z.enum([
  "unauthorized",
  "forbidden",
  "not_found",
  "validation_error",
  "conflict",
  "service_unavailable",
  "internal_error",
  "rate_limited",
  "wardrobe_too_limited",
  "media_processing_failed",
  "media_not_ready",
]);

export const apiErrorSchema = z.object({
  error: z.object({
    code: apiErrorCodeSchema,
    message: z.string().min(1),
    details: z.unknown().optional(),
  }),
});

export type { ApiErrorCode, ApiError } from "@/contracts/errors/api-error.types.js";

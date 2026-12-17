import { z } from "zod";

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.literal("closet-api"),
  timestamp: z.string().datetime(),
});

export type { HealthResponse } from "@/contracts/health/health-response.types.js";

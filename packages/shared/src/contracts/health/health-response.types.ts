import type { z } from "zod";

import type { healthResponseSchema } from "@/contracts/health/health-response.js";

export type HealthResponse = z.infer<typeof healthResponseSchema>;

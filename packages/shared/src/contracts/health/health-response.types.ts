import type { z } from "zod";

import type { healthResponseSchema } from "./health-response.js";

export type HealthResponse = z.infer<typeof healthResponseSchema>;

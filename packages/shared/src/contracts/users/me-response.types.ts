import type { z } from "zod";

import type { meResponseSchema } from "./me-response.js";

export type MeResponse = z.infer<typeof meResponseSchema>;

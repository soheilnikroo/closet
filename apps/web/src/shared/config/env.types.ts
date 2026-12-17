import type { z } from "zod";

import type { webEnvSchema } from "@/shared/config/env.js";

export type WebEnv = z.infer<typeof webEnvSchema>;

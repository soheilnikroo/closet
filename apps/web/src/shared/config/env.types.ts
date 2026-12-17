import type { z } from "zod";

import type { webEnvSchema } from "./env.js";

export type WebEnv = z.infer<typeof webEnvSchema>;

import type { z } from "zod";

import type { envSchema } from "./env.js";

export type Env = z.infer<typeof envSchema>;

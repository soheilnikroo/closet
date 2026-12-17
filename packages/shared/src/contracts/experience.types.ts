import type { z } from "zod";

import type { preferencesSchema, tryOnRequestSchema, tryOnResultSchema } from "./experience.js";

export type Preferences = z.infer<typeof preferencesSchema>;

export type TryOnRequest = z.input<typeof tryOnRequestSchema>;

export type TryOnResult = z.infer<typeof tryOnResultSchema>;

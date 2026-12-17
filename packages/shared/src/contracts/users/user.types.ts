import type { z } from "zod";

import type { userSchema } from "./user.js";

export type User = z.infer<typeof userSchema>;

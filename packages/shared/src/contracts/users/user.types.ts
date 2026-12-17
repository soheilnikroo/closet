import type { z } from "zod";

import type { userSchema } from "@/contracts/users/user.js";

export type User = z.infer<typeof userSchema>;

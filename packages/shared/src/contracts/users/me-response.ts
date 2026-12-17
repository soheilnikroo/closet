import { z } from "zod";

import { userSchema } from "@/contracts/users/user.js";

export const meResponseSchema = z.object({
  user: userSchema,
});

export type { MeResponse } from "./me-response.types.js";

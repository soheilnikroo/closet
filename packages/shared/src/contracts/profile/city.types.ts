import type { z } from "zod";

import type { citySchema } from "@/contracts/profile/city.js";

export type City = z.infer<typeof citySchema>;

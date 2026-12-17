import type { z } from "zod";

import type { profileSchema } from "@/shared/lib/demo-session.js";

export type DemoProfile = z.infer<typeof profileSchema>;

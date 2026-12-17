import type { z } from "zod";

import type { profileSchema } from "./demo-session.js";

export type DemoProfile = z.infer<typeof profileSchema>;

import type { z } from "zod";

import type {
  styleProfileSchema,
  updateStyleProfileRequestSchema,
  styleProfileResponseSchema,
} from "@/contracts/profile/style-profile.js";

export type StyleProfile = z.infer<typeof styleProfileSchema>;

export type UpdateStyleProfileRequest = z.infer<typeof updateStyleProfileRequestSchema>;

export type StyleProfileResponse = z.infer<typeof styleProfileResponseSchema>;

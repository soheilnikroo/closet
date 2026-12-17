import type { z } from "zod";

import type {
  userProfileSchema,
  updateUserProfileRequestSchema,
  userProfileResponseSchema,
  updateMeRequestSchema,
} from "@/contracts/profile/user-profile.js";

export type UserProfile = z.infer<typeof userProfileSchema>;

export type UpdateUserProfileRequest = z.infer<typeof updateUserProfileRequestSchema>;

export type UserProfileResponse = z.infer<typeof userProfileResponseSchema>;

export type UpdateMeRequest = z.infer<typeof updateMeRequestSchema>;

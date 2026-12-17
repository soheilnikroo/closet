import type {
  userProfilesTable,
  userStyleProfilesTable,
} from "@/infrastructure/database/schema/profiles.js";

export type UserProfileRow = typeof userProfilesTable.$inferSelect;

export type UserStyleProfileRow = typeof userStyleProfilesTable.$inferSelect;

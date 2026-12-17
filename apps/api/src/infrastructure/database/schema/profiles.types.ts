import type { userProfilesTable, userStyleProfilesTable } from "./profiles.js";

export type UserProfileRow = typeof userProfilesTable.$inferSelect;

export type UserStyleProfileRow = typeof userStyleProfilesTable.$inferSelect;

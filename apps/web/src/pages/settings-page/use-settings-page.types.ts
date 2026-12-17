import type { Preferences, StyleProfile, UserProfile } from "@closet/shared";

export type SettingsSnapshot = {
  profile: UserProfile;
  style: StyleProfile;
  preferences: Preferences;
};

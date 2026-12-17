import type {
  City,
  StyleProfile,
  UpdateStyleProfileRequest,
  UpdateUserProfileRequest,
  UserProfile,
} from "@closet/shared";

export type ProfileService = {
  ensureDefaults: (userId: string) => Promise<void>;
  getProfile: (userId: string) => Promise<UserProfile>;
  updateProfile: (userId: string, input: UpdateUserProfileRequest) => Promise<UserProfile>;
  getStyleProfile: (userId: string) => Promise<StyleProfile>;
  updateStyleProfile: (userId: string, input: UpdateStyleProfileRequest) => Promise<StyleProfile>;
  listCities: () => Promise<City[]>;
};

import type { UpdateMeRequest } from "@closet/shared";

import type { UserRow } from "@/infrastructure/database/index.js";
import type { ProfileService } from "@/modules/users/profile-service.js";
import type { UsersService } from "@/modules/users/users-service.js";
import type { AuthGetter } from "@/shared/auth/index.js";
import type { Env } from "@/shared/config/index.js";

export type ProfileRoutesDeps = {
  updateIdentity: (userId: string, input: UpdateMeRequest) => Promise<UserRow | undefined>;
  env: Env;
  usersService: UsersService;
  profileService: ProfileService;
  getAuth?: AuthGetter;
};

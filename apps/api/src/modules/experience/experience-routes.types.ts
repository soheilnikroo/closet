import type { Database } from "@/infrastructure/database/index.js";
import type { ProfileService } from "@/modules/users/profile-service.js";
import type { UsersService } from "@/modules/users/users-service.js";
import type { WardrobeService } from "@/modules/wardrobe/wardrobe-service.js";
import type { Env } from "@/shared/config/index.js";

export type Deps = {
  db: Database;
  env: Env;
  usersService: UsersService;
  profileService: ProfileService;
  wardrobeService: WardrobeService;
};

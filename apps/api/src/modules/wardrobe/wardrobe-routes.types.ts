import type { UsersService } from "@/modules/users/users-service.js";
import type { WardrobeService } from "@/modules/wardrobe/wardrobe-service.js";
import type { AuthGetter } from "@/shared/auth/index.js";
import type { Env } from "@/shared/config/index.js";

export type WardrobeRoutesDeps = {
  env: Env;
  usersService: UsersService;
  wardrobeService: WardrobeService;
  getAuth?: AuthGetter;
};

import type { DiscoverService } from "@/modules/shopping/discover-service.js";
import type { UsersService } from "@/modules/users/users-service.js";
import type { AuthGetter } from "@/shared/auth/index.js";
import type { Env } from "@/shared/config/index.js";

export type DiscoverRoutesDeps = {
  env: Env;
  usersService: UsersService;
  discoverService: DiscoverService;
  getAuth?: AuthGetter;
};

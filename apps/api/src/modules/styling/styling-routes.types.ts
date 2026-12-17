import type { StylingService } from "@/modules/styling/styling-service.js";
import type { UsersService } from "@/modules/users/users-service.js";
import type { AuthGetter } from "@/shared/auth/index.js";
import type { Env } from "@/shared/config/index.js";

export type StylingRoutesDeps = {
  env: Env;
  usersService: UsersService;
  stylingService: StylingService;
  getAuth?: AuthGetter;
};

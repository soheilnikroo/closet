import type { UsersService } from "@/modules/users/users-service.js";
import type { AuthGetter } from "@/shared/auth/index.js";
import type { Env } from "@/shared/config/index.js";

export type UsersRoutesDeps = {
  usersService: UsersService;
  env: Env;
  getAuth?: AuthGetter;
};

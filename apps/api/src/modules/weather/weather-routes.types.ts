import type { ProfileService } from "@/modules/users/profile-service.js";
import type { UsersService } from "@/modules/users/users-service.js";
import type { WeatherService } from "@/modules/weather/weather-service.js";
import type { AuthGetter } from "@/shared/auth/index.js";
import type { Env } from "@/shared/config/index.js";

export type WeatherRoutesDeps = {
  env: Env;
  usersService: UsersService;
  profileService: ProfileService;
  weatherService: WeatherService;
  getAuth?: AuthGetter;
};

import type { WeatherSnapshot } from "@closet/shared";

import type { Database } from "@/infrastructure/database/index.js";
import type { WeatherClient } from "@/infrastructure/weather/index.js";

export type WeatherService = {
  getForCity: (cityId: string) => Promise<WeatherSnapshot>;
  getForUserCity: (cityId: string | null) => Promise<WeatherSnapshot | null>;
};

export type WeatherServiceDeps = {
  db: Database;
  weatherClient: WeatherClient;
};

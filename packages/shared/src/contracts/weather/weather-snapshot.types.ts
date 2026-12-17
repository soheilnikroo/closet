import type { z } from "zod";

import type {
  weatherSnapshotSchema,
  weatherResponseSchema,
} from "@/contracts/weather/weather-snapshot.js";

export type WeatherSnapshot = z.infer<typeof weatherSnapshotSchema>;

export type WeatherResponse = z.infer<typeof weatherResponseSchema>;

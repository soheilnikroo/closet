import type { WeatherSnapshot } from "@closet/shared";

import type { weatherSnapshotsTable } from "@/infrastructure/database/index.js";

export function mapSnapshot(
  row: typeof weatherSnapshotsTable.$inferSelect,
  cityName: string,
): WeatherSnapshot {
  return {
    id: row.id,
    cityId: row.cityId,
    cityName,
    temperature: row.temperature,
    feelsLike: row.feelsLike,
    minTemperature: row.minTemperature,
    maxTemperature: row.maxTemperature,
    precipitationProbability: row.precipitationProbability,
    windSpeed: row.windSpeed,
    humidity: row.humidity,
    condition: row.condition,
    forecastAt: row.forecastAt.toISOString(),
    fetchedAt: row.fetchedAt.toISOString(),
  };
}

import type { weatherSnapshotsTable } from "@/infrastructure/database/schema/weather.js";

export type WeatherSnapshotRow = typeof weatherSnapshotsTable.$inferSelect;

import type { weatherSnapshotsTable } from "./weather.js";

export type WeatherSnapshotRow = typeof weatherSnapshotsTable.$inferSelect;

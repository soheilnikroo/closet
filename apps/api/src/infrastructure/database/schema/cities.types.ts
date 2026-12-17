import type { citiesTable } from "@/infrastructure/database/schema/cities.js";

export type CityRow = typeof citiesTable.$inferSelect;

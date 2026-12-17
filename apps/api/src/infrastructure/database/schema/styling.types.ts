import type { occasionsTable, outfitsTable, outfitRecommendationsTable } from "./styling.js";

export type OccasionRow = typeof occasionsTable.$inferSelect;

export type OutfitRow = typeof outfitsTable.$inferSelect;

export type OutfitRecommendationRow = typeof outfitRecommendationsTable.$inferSelect;

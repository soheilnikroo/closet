import type { z } from "zod";

import type {
  outfitItemSchema,
  outfitSchema,
  recommendationSchema,
  todayResponseSchema,
  createRecommendationRequestSchema,
  recommendationsResponseSchema,
  feedbackRequestSchema,
  feedbackResponseSchema,
  replaceItemRequestSchema,
  replaceItemResponseSchema,
  occasionSchema,
  occasionsResponseSchema,
} from "@/contracts/styling/outfit.js";

export type OutfitItem = z.infer<typeof outfitItemSchema>;

export type Outfit = z.infer<typeof outfitSchema>;

export type Recommendation = z.infer<typeof recommendationSchema>;

export type TodayResponse = z.infer<typeof todayResponseSchema>;

export type CreateRecommendationRequest = z.infer<typeof createRecommendationRequestSchema>;

export type RecommendationsResponse = z.infer<typeof recommendationsResponseSchema>;

export type FeedbackRequest = z.infer<typeof feedbackRequestSchema>;

export type FeedbackResponse = z.infer<typeof feedbackResponseSchema>;

export type ReplaceItemRequest = z.infer<typeof replaceItemRequestSchema>;

export type ReplaceItemResponse = z.infer<typeof replaceItemResponseSchema>;

export type Occasion = z.infer<typeof occasionSchema>;

export type OccasionsResponse = z.infer<typeof occasionsResponseSchema>;

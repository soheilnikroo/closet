import type {
  CreateRecommendationRequest,
  FeedbackRequest,
  Occasion,
  Recommendation,
  ReplaceItemRequest,
  StylistChatRequest,
  StylistChatResponse,
  TodayResponse,
} from "@closet/shared";

import type { AiProviders } from "@/infrastructure/ai/index.js";
import type { Database } from "@/infrastructure/database/index.js";
import type { ProfileService } from "@/modules/users/profile-service.js";
import type { WardrobeService } from "@/modules/wardrobe/wardrobe-service.js";
import type { WeatherService } from "@/modules/weather/weather-service.js";

export type StylingService = {
  listOccasions: () => Promise<Occasion[]>;
  getToday: (userId: string) => Promise<TodayResponse>;
  createRecommendations: (
    userId: string,
    input: CreateRecommendationRequest,
  ) => Promise<{ primary: Recommendation; alternatives: Recommendation[] }>;
  submitFeedback: (
    userId: string,
    recommendationId: string,
    input: FeedbackRequest,
  ) => Promise<void>;
  replaceItem: (
    userId: string,
    recommendationId: string,
    input: ReplaceItemRequest,
  ) => Promise<Recommendation>;
  chat: (userId: string, input: StylistChatRequest) => Promise<StylistChatResponse>;
};

export type StylingServiceDeps = {
  db: Database;
  wardrobeService: WardrobeService;
  profileService: ProfileService;
  weatherService: WeatherService;
  ai: AiProviders;
};

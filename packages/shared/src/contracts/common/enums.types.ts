import type { z } from "zod";

import type {
  styleTagSchema,
  fitPreferenceSchema,
  seasonSchema,
  patternSchema,
  formalitySchema,
  clothingStatusSchema,
  mediaProcessingStatusSchema,
  preferenceSourceSchema,
  outfitItemRoleSchema,
  feedbackActionSchema,
  recommendationTypeSchema,
  aiJobTypeSchema,
  aiJobStatusSchema,
} from "@/contracts/common/enums.js";

export type StyleTag = z.infer<typeof styleTagSchema>;

export type FitPreference = z.infer<typeof fitPreferenceSchema>;

export type Season = z.infer<typeof seasonSchema>;

export type Pattern = z.infer<typeof patternSchema>;

export type Formality = z.infer<typeof formalitySchema>;

export type ClothingStatus = z.infer<typeof clothingStatusSchema>;

export type MediaProcessingStatus = z.infer<typeof mediaProcessingStatusSchema>;

export type PreferenceSource = z.infer<typeof preferenceSourceSchema>;

export type OutfitItemRole = z.infer<typeof outfitItemRoleSchema>;

export type FeedbackAction = z.infer<typeof feedbackActionSchema>;

export type RecommendationType = z.infer<typeof recommendationTypeSchema>;

export type AiJobType = z.infer<typeof aiJobTypeSchema>;

export type AiJobStatus = z.infer<typeof aiJobStatusSchema>;

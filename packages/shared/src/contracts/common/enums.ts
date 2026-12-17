import { z } from "zod";

export const styleTagSchema = z.enum([
  "casual",
  "minimal",
  "classic",
  "smart_casual",
  "streetwear",
  "sporty",
  "formal",
]);

export const fitPreferenceSchema = z.enum(["fitted", "regular", "oversized"]);

export const seasonSchema = z.enum(["spring", "summer", "autumn", "winter", "all_season"]);

export const patternSchema = z.enum(["solid", "striped", "checked", "floral", "graphic", "other"]);

export const formalitySchema = z.enum(["casual", "smart_casual", "business", "formal"]);

export const clothingStatusSchema = z.enum(["active", "archived", "deleted"]);

export const mediaProcessingStatusSchema = z.enum(["pending", "processing", "ready", "failed"]);

export const preferenceSourceSchema = z.enum(["user", "ai", "interaction"]);

export const outfitItemRoleSchema = z.enum([
  "top",
  "bottom",
  "shoes",
  "outerwear",
  "accessory",
  "one_piece",
  "essentials",
]);

export const feedbackActionSchema = z.enum(["like", "dislike", "save", "worn", "regenerate"]);

export const recommendationTypeSchema = z.enum([
  "daily",
  "occasion",
  "chat",
  "alternative",
  "first_outfit",
]);

export const aiJobTypeSchema = z.enum(["clothing_vision", "product_extract", "stylist_chat"]);

export const aiJobStatusSchema = z.enum(["queued", "running", "succeeded", "failed"]);

export type {
  StyleTag,
  FitPreference,
  Season,
  Pattern,
  Formality,
  ClothingStatus,
  MediaProcessingStatus,
  PreferenceSource,
  OutfitItemRole,
  FeedbackAction,
  RecommendationType,
  AiJobType,
  AiJobStatus,
} from "@/contracts/common/enums.types.js";

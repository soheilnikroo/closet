import { z } from "zod";

import { recommendationSchema } from "@/contracts/styling/outfit.js";

export const collectionInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(500).default(""),
  occasion: z.string().trim().max(80).default(""),
  season: z.enum(["any", "spring", "summer", "autumn", "winter"]).default("any"),
  color: z.enum(["forest", "sage", "sand", "sky", "rose"]).default("forest"),
});
export const saveCollectionOutfitSchema = z.object({
  recommendationId: z.string().uuid(),
  action: z.enum(["like", "save"]).default("save"),
});
export const createCollectionSchema = collectionInputSchema.extend({
  recommendationId: z.string().uuid().optional(),
  action: z.enum(["like", "save"]).default("save"),
});
export const collectionSchema = collectionInputSchema.extend({
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
  count: z.number().int().nonnegative(),
});
export const collectionsResponseSchema = z.object({ collections: z.array(collectionSchema) });
export const collectionResponseSchema = z.object({ collection: collectionSchema });
export const collectionDetailSchema = collectionResponseSchema.extend({
  outfits: z.array(recommendationSchema),
});

export const manualOutfitSchema = z.object({
  name: z.string().trim().min(1).max(100),
  itemIds: z.array(z.string().uuid()).min(2).max(6),
  destination: z.union([
    z.object({ id: z.string().uuid() }),
    z.object({ name: collectionInputSchema.shape.name }),
  ]),
});

export type {
  OutfitCollection,
  CollectionInput,
  CreateCollection,
  SaveCollectionOutfit,
  CollectionDetail,
  ManualOutfit,
} from "@/contracts/collections.types.js";

import type { z } from "zod";

import type {
  collectionInputSchema,
  saveCollectionOutfitSchema,
  createCollectionSchema,
  collectionSchema,
  collectionDetailSchema,
  manualOutfitSchema,
} from "@/contracts/collections.js";

export type OutfitCollection = z.infer<typeof collectionSchema>;

export type CollectionInput = z.input<typeof collectionInputSchema>;

export type CreateCollection = z.input<typeof createCollectionSchema>;

export type SaveCollectionOutfit = z.input<typeof saveCollectionOutfitSchema>;

export type CollectionDetail = z.infer<typeof collectionDetailSchema>;

export type ManualOutfit = z.infer<typeof manualOutfitSchema>;

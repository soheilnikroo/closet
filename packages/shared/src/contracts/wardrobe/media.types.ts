import type { z } from "zod";

import type {
  detectedGarmentSchema,
  mediaAssetSchema,
  mediaAssetResponseSchema,
  confirmMediaRequestSchema,
  confirmMediaResponseSchema,
  sampleCatalogResponseSchema,
} from "@/contracts/wardrobe/media.js";

export type DetectedGarment = z.infer<typeof detectedGarmentSchema>;

export type MediaAsset = z.infer<typeof mediaAssetSchema>;

export type MediaAssetResponse = z.infer<typeof mediaAssetResponseSchema>;

export type ConfirmMediaRequest = z.infer<typeof confirmMediaRequestSchema>;

export type ConfirmMediaResponse = z.infer<typeof confirmMediaResponseSchema>;

export type SampleCatalogResponse = z.infer<typeof sampleCatalogResponseSchema>;

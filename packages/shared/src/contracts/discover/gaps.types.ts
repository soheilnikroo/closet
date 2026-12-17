import type { z } from "zod";

import type {
  wardrobeGapSchema,
  productSchema,
  discoverGapsResponseSchema,
} from "@/contracts/discover/gaps.js";

export type Product = z.infer<typeof productSchema>;

export type WardrobeGap = z.infer<typeof wardrobeGapSchema>;

export type DiscoverGapsResponse = z.infer<typeof discoverGapsResponseSchema>;

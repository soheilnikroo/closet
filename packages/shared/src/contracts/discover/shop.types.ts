import type { z } from "zod";

import type { shopCategorySchema, shopOffersResponseSchema } from "@/contracts/discover/shop.js";

export type ShopCategory = z.infer<typeof shopCategorySchema>;

export type ShopOffersResponse = z.infer<typeof shopOffersResponseSchema>;

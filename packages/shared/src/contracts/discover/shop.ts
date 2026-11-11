import { z } from "zod";

export const shopCategorySchema = z.enum(["basics", "shirt", "jacket", "trousers", "loafers"]);
export type ShopCategory = z.infer<typeof shopCategorySchema>;
export const shopOfferSchema = z.object({
  id: z.string(),
  title: z.string(),
  imageUrl: z.url(),
  url: z.url(),
  merchant: z.literal("Digikala"),
  seller: z.string(),
  brand: z.string(),
  priceRial: z.number().int().positive(),
  variant: z.string(),
});
export const shopOffersResponseSchema = z.object({
  offers: z.array(shopOfferSchema),
  checkedAt: z.iso.datetime().nullable(),
  stale: z.boolean(),
});
export type ShopOffersResponse = z.infer<typeof shopOffersResponseSchema>;

import {
  shopOffersResponseSchema,
  type ShopCategory,
  type ShopOffersResponse,
} from "@closet/shared";
import { z } from "zod";

const queries: Record<ShopCategory, string> = {
  basics: "تیشرت",
  shirt: "پیراهن",
  jacket: "کت",
  trousers: "شلوار",
  loafers: "کفش روزمره",
};
const product = z.object({
  id: z.number().int().positive(),
  title_fa: z.string().min(1),
  status: z.literal("marketable"),
  images: z.object({ main: z.object({ url: z.array(z.url()).min(1) }) }),
  data_layer: z.object({ brand: z.string().optional() }).optional(),
  default_variant: z.object({
    status: z.literal("marketable"),
    price: z.object({
      selling_price: z.number().int().positive(),
      marketable_stock: z.number().positive(),
    }),
    seller: z.object({ title: z.string() }),
    size: z.object({ title: z.string() }).nullish(),
  }),
});
/** Public, undocumented catalog adapter. Fail closed if the upstream format changes. */
export function parsePublicOffers(data: unknown, checkedAt: string): ShopOffersResponse {
  const envelope = z.object({ data: z.object({ products: z.array(z.unknown()) }) }).parse(data);
  const offers: ShopOffersResponse["offers"] = [];
  for (const entry of envelope.data.products) {
    const result = product.safeParse(entry);
    if (!result.success) {
      continue;
    }
    const p = result.data;
    const imageUrl = p.images.main.url[0];
    if (!imageUrl) {
      continue;
    }
    const image = new URL(imageUrl);
    if (image.protocol !== "https:" || image.hostname !== "dkstatics-public.digikala.com") {
      continue;
    }
    offers.push({
      id: `digikala:${p.id}`,
      title: p.title_fa,
      imageUrl,
      url: `https://www.digikala.com/product/dkp-${p.id}/`,
      merchant: "Digikala",
      seller: p.default_variant.seller.title,
      brand: p.data_layer?.brand ?? "",
      priceRial: p.default_variant.price.selling_price,
      variant: p.default_variant.size?.title ?? "",
    });
    if (offers.length === 8) {
      break;
    }
  }
  return shopOffersResponseSchema.parse({ offers, checkedAt, stale: false });
}
export function createPublicShop(fetcher: typeof fetch = fetch) {
  const cache = new Map<ShopCategory, { at: number; data: ShopOffersResponse }>();
  const pending = new Map<ShopCategory, Promise<ShopOffersResponse>>();
  return {
    async list(category: ShopCategory): Promise<ShopOffersResponse> {
      const cached = cache.get(category);
      if (cached && Date.now() - cached.at < 15 * 60_000) {
        return cached.data;
      }
      const running = pending.get(category);
      if (running) {
        return running;
      }
      const task = (async () => {
        try {
          const url = new URL("https://api.digikala.com/v1/search/");
          url.searchParams.set("q", queries[category]);
          const response = await fetcher(url, {
            signal: AbortSignal.timeout(5000),
            redirect: "error",
          });
          if (!response.ok) {
            throw new Error("Shop unavailable");
          }
          const data = parsePublicOffers(await response.json(), new Date().toISOString());
          cache.set(category, { at: Date.now(), data });
          return data;
        } catch {
          // Limit stale prices to one day; the client always labels the observation time.
          if (cached && Date.now() - cached.at < 86_400_000) {
            return { ...cached.data, stale: true };
          }
          return { offers: [], checkedAt: null, stale: true };
        } finally {
          pending.delete(category);
        }
      })();
      pending.set(category, task);
      return task;
    },
  };
}

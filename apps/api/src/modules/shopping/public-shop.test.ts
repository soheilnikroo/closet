import { afterEach, describe, expect, it, vi } from "vitest";

import { createPublicShop, parsePublicOffers } from "@/modules/shopping/public-shop.js";

const item = {
  id: 123,
  title_fa: "Test shirt",
  status: "marketable",
  images: { main: { url: ["https://dkstatics-public.digikala.com/shirt.jpg"] } },
  default_variant: {
    status: "marketable",
    price: { selling_price: 14990000, marketable_stock: 2 },
    seller: { title: "Store" },
    size: { title: "L" },
  },
};
const payload = { data: { products: [item] } };
afterEach(() => vi.useRealTimers());
describe("public shop catalog", () => {
  it("preserves rial prices and rejects invalid, unavailable and untrusted-image products", () => {
    const result = parsePublicOffers(
      {
        data: {
          products: [
            item,
            { ...item, status: "out_of_stock" },
            { ...item, images: { main: { url: ["https://evil.example/image"] } } },
            {},
          ],
        },
      },
      new Date().toISOString(),
    );
    expect(result.offers).toHaveLength(1);
    expect(result.offers[0]).toMatchObject({
      priceRial: 14990000,
      url: "https://www.digikala.com/product/dkp-123/",
      variant: "L",
    });
  });
  it("deduplicates concurrent fetches, caches and labels fallback prices", async () => {
    vi.useFakeTimers();
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(payload)));
    const shop = createPublicShop(fetcher);
    const [a, b] = await Promise.all([shop.list("shirt"), shop.list("shirt")]);
    expect(a).toEqual(b);
    expect(fetcher).toHaveBeenCalledTimes(1);
    await shop.list("shirt");
    expect(fetcher).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(16 * 60_000);
    fetcher.mockRejectedValue(new Error("offline"));
    expect(await shop.list("shirt")).toMatchObject({ stale: true, offers: a.offers });
    vi.advanceTimersByTime(86_400_000);
    expect(await shop.list("shirt")).toEqual({ stale: true, offers: [], checkedAt: null });
  });
  it("returns an honest empty fallback when the public API changes", async () => {
    const shop = createPublicShop(vi.fn<typeof fetch>().mockResolvedValue(new Response("{}")));
    expect(await shop.list("basics")).toEqual({ offers: [], checkedAt: null, stale: true });
  });
});

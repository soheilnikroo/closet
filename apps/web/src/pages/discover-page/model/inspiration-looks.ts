import type { Product } from "@closet/shared";
export function buildInspirationLooks(products: Product[]) {
  const sorted = products.toSorted((a, b) => a.id.localeCompare(b.id));
  const tops = sorted.filter((p) =>
    ["shirt", "t-shirt", "blouse", "sweater", "hoodie"].includes(p.categorySlug),
  );
  const bottom = sorted.find((p) =>
    ["trousers", "jeans", "skirt", "shorts"].includes(p.categorySlug),
  );
  const shoes = sorted.find((p) =>
    ["loafers", "sneakers", "boots", "sandals"].includes(p.categorySlug),
  );
  const layers = sorted.filter((p) => ["jacket", "coat", "blazer"].includes(p.categorySlug));
  if (!bottom || !shoes) {
    return [];
  }
  return tops
    .flatMap((top) =>
      (layers.length ? layers : [undefined]).map((layer) => {
        const pieces = layer ? [top, bottom, layer, shoes] : [top, bottom, shoes];
        return {
          id: `look:${pieces.map((piece) => piece.id).join(":")}`,
          pieces,
          style: top.styleTags[0] ?? "casual",
        };
      }),
    )
    .slice(0, 8);
}

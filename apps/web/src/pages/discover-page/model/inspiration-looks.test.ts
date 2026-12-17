import type { Product } from "@closet/shared";
import { describe, expect, it } from "vitest";

import { buildInspirationLooks } from "@/pages/discover-page/model/inspiration-looks.js";
const piece = (id: string, categorySlug: string): Product => ({
  id,
  categorySlug,
  name: id,
  nameFa: id,
  color: "navy",
  imageUrl: "/test.svg",
  styleTags: ["minimal"],
});
const catalog = [
  piece("top1", "shirt"),
  piece("top2", "shirt"),
  piece("bottom", "trousers"),
  piece("shoes", "loafers"),
  piece("layer1", "jacket"),
  piece("layer2", "jacket"),
];
describe("inspiration looks", () => {
  it("builds distinct complete looks and preserves save IDs when API ordering changes", () => {
    const looks = buildInspirationLooks(catalog);
    expect(looks).toHaveLength(4);
    expect(new Set(looks.map((look) => look.id)).size).toBe(4);
    expect(buildInspirationLooks(catalog.toReversed())).toEqual(looks);
    expect(
      looks.every(
        (look) =>
          look.pieces.some((p) => p.categorySlug === "trousers") &&
          look.pieces.some((p) => p.categorySlug === "loafers"),
      ),
    ).toBe(true);
  });
  it("does not label incomplete product groups as full looks", () => {
    expect(buildInspirationLooks([piece("top", "shirt")])).toEqual([]);
  });
});

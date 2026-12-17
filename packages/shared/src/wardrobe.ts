import { resources } from "@/copy.js";
import type { ClothingItem, ClothingCategory, Product, Recommendation, Season } from "@/index.js";
import type { Filters, ClothingPreference, CategoryGroup } from "@/wardrobe.types.js";

const englishSamples = resources["en-GB"].translation.samples;
const persianSamples = resources["fa-IR"].translation.samples;
const sampleNames = new Map([
  [englishSamples.shirt, persianSamples.shirt],
  [englishSamples.tee, persianSamples.tee],
  [englishSamples.trousers, persianSamples.trousers],
  [englishSamples.jeans, persianSamples.jeans],
  [englishSamples.sneakers, persianSamples.sneakers],
  [englishSamples.jacket, persianSamples.jacket],
  [englishSamples.blazer, persianSamples.blazer],
  [englishSamples.scarf, persianSamples.scarf],
  [englishSamples.cottonShirt, persianSamples.cottonShirt],
  [englishSamples.oliveTrousers, persianSamples.oliveTrousers],
  [englishSamples.loafers, persianSamples.loafers],
  [englishSamples.blackSneakers, persianSamples.blackSneakers],
]);

export function isSampleName(item: ClothingItem) {
  return item.sourceType === "sample_catalog" && sampleNames.has(item.name);
}

export function garmentName(item: ClothingItem, language: string) {
  if (item.sourceType === "sample_catalog" && language.startsWith("fa")) {
    return sampleNames.get(item.name) ?? item.name;
  }
  return item.name;
}
const NAMED_COLORS: Record<string, string> = {
  white: "#f4f7f2",
  black: "#1c1c1c",
  blue: "#699aca",
  charcoal: "#535655",
  indigo: "#445e83",
  navy: "#1e3a5f",
  red: "#b42318",
  green: "#2f6a3a",
  beige: "#e6d3b3",
  brown: "#7a5230",
  grey: "#8a918a",
  gray: "#8a918a",
  pink: "#e7a0b4",
  yellow: "#e2c15a",
  orange: "#c46521",
  cream: "#f3ead7",
  olive: "#6b7340",
};

export function clothingColor(name: string): string {
  const key = name.trim().toLowerCase();
  return NAMED_COLORS[key] ?? "#d7e3d4";
}
export function buildInspirationLooks(products: Product[]) {
  // Hermes on the SDK 58 Android client lacks Array.prototype.toSorted.
  const sorted = products.slice();
  sorted.sort((a, b) => a.id.localeCompare(b.id));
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
export function matchesCatalog(pieces: Product[], query: string) {
  const text = pieces
    .flatMap((p) => [
      p.name,
      p.nameFa,
      p.categorySlug,
      p.demoOffer?.brand,
      p.demoOffer?.seller,
      ...p.styleTags,
    ])
    .join(" ")
    .replaceAll("_", " ")
    .toLocaleLowerCase();
  return query
    .trim()
    .toLocaleLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

export const CLOSET_SLOTS: readonly ClothingItem["slot"][] = [
  "top",
  "bottom",
  "one_piece",
  "shoes",
  "outerwear",
  "accessory",
  "essentials",
];

export const MANUAL_SEASONS: readonly Season[] = [
  "all_season",
  "spring",
  "summer",
  "autumn",
  "winter",
];

export const MANUAL_COLORS = [
  "white",
  "black",
  "blue",
  "navy",
  "red",
  "green",
  "beige",
  "brown",
  "grey",
  "pink",
  "yellow",
  "orange",
  "cream",
  "olive",
  "indigo",
  "charcoal",
];
export const brands = [
  "Zara",
  "Nike",
  "adidas",
  "H&M",
  "Mango",
  "Levi’s",
  "Uniqlo",
  "COS",
  "Puma",
  "New Balance",
  "The North Face",
  "Massimo Dutti",
  "Bershka",
  "Pull&Bear",
  "Stradivarius",
  "Reebok",
  "Converse",
  "Vans",
  "Lacoste",
  "Ralph Lauren",
  "Tommy Hilfiger",
  "Calvin Klein",
  "ASICS",
  "Gap",
  "Gucci",
  "Prada",
  "Dior",
  "Chanel",
  "Balenciaga",
  "Burberry",
  "Louis Vuitton",
  "J.Crew",
  "Marks & Spencer",
  "Patagonia",
  "Under Armour",
  "Skechers",
  "Koton",
  "LC Waikiki",
  "DeFacto",
  "Sarar",
  "Hackett",
  "تن‌درست",
  "بادی اسپینر",
  "هاکوپیان",
  "نوین چرم",
  "چرم مشهد",
  "جوتی جینز",
  "درسا",
];
const normalize = (text: string) =>
  text.toLocaleLowerCase().replaceAll("ي", "ی").replaceAll("ك", "ک").replace(/[‌-]/g, " ");
export function filterCloset(
  items: ClothingItem[],
  categories: ClothingCategory[],
  filters: Filters,
  query: string,
  language: string,
  t: (key: string, fallback?: string) => string,
) {
  const tokens = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const filtered = items.filter((item) => {
    if (filters.slot && filters.slot !== item.slot) {
      return false;
    }
    if (filters.brand && filters.brand !== item.brand) {
      return false;
    }
    if (filters.color && ![item.primaryColor, ...item.colors].includes(filters.color)) {
      return false;
    }
    if (
      filters.season &&
      !item.seasons.includes("all_season") &&
      !item.seasons.includes(filters.season)
    ) {
      return false;
    }
    if (!tokens.length) {
      return true;
    }
    const type = categories.find((c) => c.id === item.categoryId);
    const text = normalize(
      [
        item.name,
        garmentName(item, language),
        item.categorySlug,
        type?.name,
        type?.nameFa,
        ...[item.primaryColor, ...item.colors].flatMap((c) => [c, t("closet.colors." + c, c)]),
        item.brand,
        item.material,
        item.material ? t("deck.materials." + item.material.toLowerCase(), item.material) : "",
        item.size,
        item.fit,
        item.fit ? t("experience." + item.fit) : "",
        ...item.seasons.flatMap((season) => [season, t("closet.seasons." + season)]),
        ...(item.labels ?? []),
        ...item.styleTags,
        t("closet.slots." + item.slot),
      ].join(" "),
    );
    return tokens.every((token) => text.includes(token));
  });
  if (filters.sort === "az") {
    filtered.sort((a, b) =>
      garmentName(a, language).localeCompare(garmentName(b, language), language),
    );
  }
  if (filters.sort === "new") {
    filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  if (filters.sort === "unused") {
    filtered.sort((a, b) => (a.lastWornAt ?? "").localeCompare(b.lastWornAt ?? ""));
  }
  return filtered;
}
export function toggleOutfitPiece(current: ClothingItem[], item: ClothingItem) {
  const rest = current.filter((p) => p.slot !== item.slot && !conflictingLayers(p.slot, item.slot));
  if (current.some((p) => p.id === item.id)) {
    return rest;
  }
  return [...rest, item];
}
export function photoAllowed(type: string, size: number) {
  return (
    ["image/jpeg", "image/png", "image/webp"].includes(type) && size > 0 && size <= 12 * 1024 * 1024
  );
}

export function conflictingLayers(a: ClothingItem["slot"], b: ClothingItem["slot"]) {
  if (a === "one_piece") {
    return b === "top" || b === "bottom";
  }
  if (b === "one_piece") {
    return a === "top" || a === "bottom";
  }
  return false;
}

export function hasOutfitBasics(slots: ReadonlySet<ClothingItem["slot"]>) {
  if (!slots.has("shoes")) {
    return false;
  }
  if (slots.has("one_piece")) {
    return true;
  }
  return slots.has("top") && slots.has("bottom");
}

export const clothingPreferences: readonly ClothingPreference[] = ["women", "men", "all"];
const common = [
  "t-shirt",
  "shirt",
  "jeans",
  "trousers",
  "sneakers",
  "hoodie",
  "sweater",
  "jacket",
  "coat",
  "shorts",
  "boots",
  "bag",
];
const featured = {
  women: ["dress", "blouse", "manteau", "skirt", "headscarf", "heels"],
  men: ["polo", "suit", "dress-shirt", "chinos", "loafers", "tie"],
  all: ["dress", "blouse", "skirt", "polo", "suit", "manteau"],
};
const compact = (value: string) => normalize(value).replace(/\s/g, "");
export function categoryChoices(
  categories: ClothingCategory[],
  preference: ClothingPreference,
  group: CategoryGroup,
  query: string,
) {
  const term = compact(query);
  const eligible = categories.filter(({ audience }) => {
    if (preference === "all" || !audience) {
      return true;
    }
    return audience === "unisex" || audience === preference;
  });
  if (term) {
    return eligible.filter((c) =>
      [c.name, c.nameFa, c.slug].some((value) => compact(value).includes(term)),
    );
  }
  if (group !== "popular") {
    return eligible.filter((c) => c.slot === group);
  }
  const bySlug = new Map(eligible.map((c) => [c.slug, c]));
  const slugs = [...common.slice(0, 3), ...featured[preference], ...common.slice(3)];
  const popular = slugs.flatMap((slug) => bySlug.get(slug) ?? []);
  if (popular.length) {
    return popular;
  }
  return eligible.slice(0, 18);
}
export function cardDetails(
  item: ClothingItem,
  category: string,
  seasons: Record<Season, string>,
  language: string,
) {
  const name = normalize(garmentName(item, language));
  const brand = item.brand?.trim();
  const caption = [brand, category].find((text) => text && !name.includes(normalize(text))) ?? "";
  const keys = MANUAL_SEASONS.filter((key) => item.seasons.includes(key));
  const icons: Season[] = keys.includes("all_season") || keys.length === 4 ? ["all_season"] : keys;
  return { caption, icons, seasonLabel: icons.map((key) => seasons[key]).join(" · ") };
}

export function pieceGuide(category: Pick<ClothingCategory, "slot" | "slug">, oneSize: string) {
  const { slug, slot } = category;
  const alpha = ["XS", "S", "M", "L", "XL", "XXL"];
  const sizes = () => {
    if (slot === "shoes") {
      return ["EU 37", "EU 38", "EU 39", "EU 40", "EU 41", "EU 42", "EU 43", "EU 44"];
    }
    if (["jeans", "chinos", "cargo", "trousers"].includes(slug)) {
      return ["W28", "W30", "W32", "W34", "W36"];
    }
    if (slug === "belt") {
      return ["80 cm", "85 cm", "90 cm", "95 cm", "100 cm"];
    }
    if (slug === "bra") {
      return ["75B", "75C", "80B", "80C", "85B"];
    }
    if (slug === "ring") {
      return ["EU 50", "EU 52", "EU 54", "EU 56", "EU 58"];
    }
    if (slug === "socks") {
      return ["EU 35–38", "EU 39–42", "EU 43–46"];
    }
    if (slot === "accessory" && !["gloves", "tights", "hat", "cap"].includes(slug)) {
      return [oneSize];
    }
    if (["suit", "tuxedo", "blazer"].includes(slug)) {
      return ["EU 44", "EU 46", "EU 48", "EU 50", "EU 52"];
    }
    return alpha;
  };
  const materials = () => {
    if (slot === "shoes") {
      return ["leather", "suede", "canvas", "mesh", "synthetic"];
    }
    if (["necklace", "bracelet", "earrings", "ring", "watch", "cufflinks"].includes(slug)) {
      return ["metal", "leather", "synthetic"];
    }
    if (["bag", "handbag", "belt", "wallet", "clutch", "backpack"].includes(slug)) {
      return ["leather", "canvas", "nylon", "suede"];
    }
    if (slug === "jeans") {
      return ["denim", "cotton", "elastane"];
    }
    if (
      ["leggings", "swimsuit", "bikini", "sports-bra", "sports-top", "swim-trunks"].includes(slug)
    ) {
      return ["nylon", "polyester", "elastane", "cotton"];
    }
    if (slot === "outerwear" || ["sweater", "scarf", "beanie"].includes(slug)) {
      return ["wool", "cotton", "polyester", "denim", "fleece", "leather"];
    }
    return ["cotton", "linen", "polyester", "viscose", "silk"];
  };
  const options = sizes();
  let example = options[1] ?? oneSize;
  if (options[0] === "W28") {
    example = "W30 L32";
  } else if (options === alpha) {
    example = "M";
  }
  return {
    sizes: options,
    materials: materials(),
    example,
  };
}

export function materialLabel(value: string | null | undefined, labels: Record<string, string>) {
  const key = value?.trim().toLowerCase() ?? "";
  if (Object.keys(labels).includes(key)) {
    return labels[key] ?? "";
  }
  return value ?? "";
}

export function materialValue(input: string | null | undefined, labels: Record<string, string>) {
  const text = input?.trim();
  if (!text) {
    return null;
  }
  return (
    Object.keys(labels).find((key) => key === text.toLowerCase() || labels[key] === text) ?? text
  );
}

export const pieceSymbols = {
  top: "M8 3Q12 8 16 3L22 6 20 11 17 10V21H7V10L4 11 2 6Z",
  bottom: "M6 3H18L20 21H14L12 10 10 21H4ZM6 7H18",
  shoes: "M3 8V18Q3 20 6 20H21V16Q21 14 17 13L11 7Q7 11 3 8ZM3 16H21M12 12L14 10",
  one_piece: "M9 3Q12 7 15 3L17 7 15 11 21 20Q12 23 3 20L9 11 7 7ZM9 11H15",
  outerwear: "M9 3H15L20 6 22 17 18 18 17 11V21H7V11L6 18 2 17 4 6ZM9 3L12 9 15 3M12 9V21",
  accessory: "M5 8H19L21 21H3ZM9 10V6A3 3 0 0 1 15 6V10",
  essentials: "M3 5H21V9Q15 10 14 19H10Q9 10 3 9ZM3 9H21",
  hanger: "M9 6A3 3 0 1 1 12 9V11L2 17Q1 19 4 19H20Q23 19 22 17L12 11",
  spring: "M12 22V12M12 17Q2 17 3 8Q12 8 12 17ZM12 12Q12 3 21 3Q21 12 12 12Z",
  summer:
    "M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10M12 1V3M12 21V23M1 12H3M21 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4",
  autumn: "M3 21L15 9M6 18Q0 6 20 3Q22 21 6 18ZM11 13V9M9 15H14",
  winter:
    "M12 2V22M3 7L21 17M3 17L21 7M9 4L12 7 15 4M9 20L12 17 15 20M3 11L7 9 6 5M18 19L17 15 21 13M6 19L7 15 3 13M21 11L17 9 18 5",
  all_season:
    "M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5ZM3 10H21M8 3V7M16 3V7M8 15L11 18 16 13",
  tag: "M3 3H12L22 13 13 22 3 12ZM8 7A1 1 0 1 0 8 9A1 1 0 1 0 8 7",
};

export const seasonInk = {
  spring: "#357653",
  summer: "#af6505",
  autumn: "#a34f2b",
  winter: "#326fa1",
  all_season: "#53685f",
};
export function typeSymbol(item: ClothingItem) {
  if (item.slot === "one_piece" && !["dress", "gown", "sundress"].includes(item.categorySlug)) {
    return "hanger";
  }
  if (item.slot === "essentials") {
    return "hanger";
  }
  const isBag = ["bag", "backpack", "handbag", "clutch"].includes(item.categorySlug);
  if (item.slot === "accessory" && !isBag) {
    return "hanger";
  }
  return item.slot;
}

/** Horizontal travel in CSS pixels or native layout points. */
export function swipeThreshold(width: number) {
  return Math.round(Math.min(60, Math.max(42, width * 0.13)));
}

/** The trailing edge must clear the screen even on tall phones at a slight tilt.
 * Speed is measured in layout points per millisecond, in the chosen direction. */
export function swipeExit(width: number, distance: number, speed: number) {
  const travel = Math.max(width + 40, distance);
  const remaining = Math.min(1, (travel - distance) / travel);
  const flick = Math.min(1, Math.max(0, speed) / 2);
  const duration = Math.round(120 + 180 * remaining - 85 * flick * remaining);
  return {
    travel,
    duration,
    ease: [0.26, 0.1 + 0.62 * flick, 0.36, 1] satisfies [number, number, number, number],
  };
}

export function isManualOutfit(look: Recommendation) {
  // Older saved snapshots used the user's title as their explanation.
  return look.isManual ?? look.explanation === look.outfit.name;
}

export function lookExplanation(look: Recommendation, lang: string) {
  const text = look.explanation.trim();
  const persian = lang.startsWith("fa");
  const persianText = /^[^a-zA-Z\u0600-\u06ff]*[\u0600-\u06ff]/u.test(text);
  if (text && persian === persianText) {
    return text;
  }

  // Cached looks may have been generated before the user switched languages.
  const layer = look.outfit.items.find(({ item }) => item?.slot === "outerwear")?.item;
  const copy = resources[persian ? "fa-IR" : "en-GB"].translation.lookNote;
  if (!layer) {
    return copy.accessory;
  }
  return copy.layer.replace("{{layer}}", () => garmentName(layer, lang));
}

export type { Filters, ClothingPreference, CategoryGroup } from "@/wardrobe.types.js";

export function toggleSeason(current: Season[], next: Season): Season[] {
  if (next === "all_season") {
    return ["all_season"];
  }
  const others = current.filter((s) => s !== "all_season" && s !== next);
  if (!current.includes(next)) {
    return [...others, next];
  }
  if (others.length) {
    return others;
  }
  return ["all_season"];
}

import type { Product } from "@closet/shared";
export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "idea-0",
    name: "Denim jacket",
    nameFa: "کت جین",
    categorySlug: "jacket",
    color: "#384d67",
    imageUrl: "/catalog/piece-5.webp",
    styleTags: ["minimal", "smart_casual"],
  },
  {
    id: "idea-1",
    name: "Chocolate loafers",
    nameFa: "کالج قهوه‌ای",
    categorySlug: "loafers",
    color: "#795b48",
    imageUrl: "/catalog/piece-10.webp",
    styleTags: ["minimal", "smart_casual"],
  },
  {
    id: "idea-2",
    name: "White cotton shirt",
    nameFa: "پیراهن نخی سفید",
    categorySlug: "shirt",
    color: "#faf9ef",
    imageUrl: "/catalog/piece-0.webp",
    styleTags: ["minimal", "smart_casual"],
  },
  {
    id: "idea-3",
    name: "Easy tailored trousers",
    nameFa: "شلوار راسته",
    categorySlug: "trousers",
    color: "#202020",
    imageUrl: "/catalog/piece-2.webp",
    styleTags: ["minimal", "smart_casual"],
  },
  {
    id: "idea-4",
    name: "Sky-blue cotton shirt",
    nameFa: "پیراهن نخی آبی",
    categorySlug: "shirt",
    color: "#a5becb",
    imageUrl: "/catalog/piece-8.webp",
    styleTags: ["minimal", "smart_casual"],
  },
  {
    id: "idea-5",
    name: "Soft charcoal jacket",
    nameFa: "کت زغالی",
    categorySlug: "jacket",
    color: "#5d6062",
    imageUrl: "/catalog/piece-6.webp",
    styleTags: ["minimal", "smart_casual"],
  },
];

// Fictional listings only returned by the mock shop.
export const demoOffers: Record<string, Product["demoOffer"]> = {
  "idea-0": {
    brand: "North Loom",
    seller: "Willow Studio",
    priceRial: 24900000,
    sizes: "S, M, L, XL",
  },
  "idea-1": { brand: "Alder", seller: "Elm Shoes", priceRial: 19900000, sizes: "38–44" },
  "idea-2": { brand: "North Loom", seller: "Willow Studio", priceRial: 9800000, sizes: "S, M, L" },
  "idea-3": { brand: "Studio Eight", seller: "Willow Studio", priceRial: 14500000, sizes: "30–36" },
  "idea-4": {
    brand: "Studio Eight",
    seller: "Willow Studio",
    priceRial: 11600000,
    sizes: "S, M, XL",
  },
  "idea-5": { brand: "Alder", seller: "Willow Studio", priceRial: 28700000, sizes: "M, L, XL" },
};

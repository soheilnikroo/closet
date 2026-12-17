import type { ClothingItem } from "@closet/shared";
import { filterCloset } from "@closet/shared/wardrobe";
import { useState } from "react";
import { useWindowDimensions } from "react-native";
import { useStore } from "zustand";

import { useSession } from "../../shared/session/session";
import type { ClosetProps } from "./closet.types";

export function useCloset({ items, categories }: ClosetProps) {
  const { lang, c, store } = useSession();
  const { query, setQuery, filters, setFilters, clear } = useStore(store);
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<ClothingItem | null>(null);

  function categoryLabel(item: ClothingItem) {
    const category = categories.find((cat) => cat.id === item.categoryId);
    return category
      ? lang === "fa-IR"
        ? category.nameFa
        : category.name
      : c.closet.slots[item.slot];
  }

  const width = useWindowDimensions().width;
  const columns = width >= 700 ? 4 : width >= 510 ? 3 : 2;
  const translations: Record<string, string> = {
    ...c.closet.slots,
    ...c.closet.colors,
    ...c.closet.seasons,
    ...c.deck.materials,
  };
  const results = filterCloset(items, categories, filters, query, lang, (key, fallback) => {
    return translations[key.split(".").pop() ?? ""] ?? fallback ?? key;
  });
  return {
    brands: [...new Set(items.flatMap((item) => (item.brand ? [item.brand] : [])))],
    c,
    clear,
    query,
    setQuery,
    filters,
    setFilters,
    open,
    setOpen,
    detail,
    setDetail,
    categoryLabel,
    width,
    columns,
    results,
  };
}

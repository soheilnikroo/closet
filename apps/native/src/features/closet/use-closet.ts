import type { ClothingItem } from "@closet/shared";
import { filterCloset } from "@closet/shared/wardrobe";
import { useState } from "react";
import { useWindowDimensions } from "react-native";
import { useStore } from "zustand";

import type { ClosetProps } from "@/features/closet/closet.types";
import { useSession } from "@/shared/session/session";

export function useCloset({ items, categories }: ClosetProps) {
  const { lang, c, store } = useSession();
  const { query, setQuery, filters, setFilters, clear } = useStore(store);
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<ClothingItem | null>(null);

  function categoryLabel(item: ClothingItem) {
    const category = categories.find((cat) => cat.id === item.categoryId);
    if (!category) {
      return c.closet.slots[item.slot];
    }
    return lang === "fa-IR" ? category.nameFa : category.name;
  }

  const width = useWindowDimensions().width;
  const columns = closetColumns(width);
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

function closetColumns(width: number) {
  if (width >= 700) {
    return 4;
  }
  if (width >= 510) {
    return 3;
  }
  return 2;
}

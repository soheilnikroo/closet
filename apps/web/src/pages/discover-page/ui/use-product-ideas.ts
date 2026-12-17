import type { Product } from "@closet/shared";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { matchesCatalog } from "@/pages/discover-page/model/matches-catalog.js";
import type { ProductIdeasProps } from "@/pages/discover-page/ui/product-ideas.types.js";
import { useSavedIdeas } from "@/pages/discover-page/ui/use-saved-ideas.js";

export function useProductIdeas({ products, query }: ProductIdeasProps) {
  const { t, i18n } = useTranslation();
  const { saved, busy, ready, error, toggle } = useSavedIdeas();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Product | null>(null);
  const [onlySaved, setOnlySaved] = useState(false);
  if (!products.length) {
    return null;
  }

  const visible = products.filter(
    (product) => (!onlySaved || saved.includes(product.id)) && matchesCatalog([product], query),
  );
  return {
    t,
    i18n,
    navigate,
    selected,
    setSelected,
    saved,
    onlySaved,
    setOnlySaved,
    ready,
    busy,
    error,
    toggle,
    visible,
  };
}

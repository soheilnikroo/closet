import type { Product } from "@closet/shared";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { buildInspirationLooks } from "@/pages/discover-page/model/inspiration-looks.js";
import { matchesCatalog } from "@/pages/discover-page/model/matches-catalog.js";
import type { InspirationLooksProps } from "@/pages/discover-page/ui/inspiration-looks.types.js";
import { useSavedIdeas } from "@/pages/discover-page/ui/use-saved-ideas.js";

export function useInspirationLooks({ products, query }: InspirationLooksProps) {
  const { t, i18n } = useTranslation();
  const { saved, busy, ready, error, toggle } = useSavedIdeas();
  const navigate = useNavigate();
  const looks = buildInspirationLooks(products);
  const [onlySaved, setOnlySaved] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = looks.find((look) => look.id === selectedId);
  const name = (product: Product) =>
    i18n.language.startsWith("fa") ? product.nameFa : product.name;

  const visible = looks.filter(
    (look) => (!onlySaved || saved.includes(look.id)) && matchesCatalog(look.pieces, query),
  );

  if (!looks.length) {
    return null;
  }
  return {
    t,
    i18n,
    navigate,
    looks,
    saved,
    ready,
    busy,
    error,
    onlySaved,
    setOnlySaved,
    setSelectedId,
    selected,
    toggle,
    name,
    visible,
  };
}

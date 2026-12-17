import { itemsQuery } from "@closet/shared/state";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useApiClient } from "@/shared/hooks";

import type { LookShopProps } from "./look-shop.types.js";

export function useLookShop({ pieces }: LookShopProps) {
  const { t, i18n } = useTranslation();
  const api = useApiClient();
  const wardrobe = useQuery(itemsQuery(api)).data?.items ?? [];
  const [mine, setMine] = useState<string[]>([]);
  const demo = pieces.every((p) => p.demoOffer);
  const total = pieces.reduce(
    (sum, p) => sum + (mine.includes(p.id) ? 0 : (p.demoOffer?.priceRial ?? 0)),
    0,
  );
  return { t, i18n, wardrobe, mine, setMine, demo, total };
}

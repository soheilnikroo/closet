import { offersQuery } from "@closet/shared/state";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import type { ShopResultsProps } from "@/features/shop-suggestions/shop-results.types.js";
import { useApiClient } from "@/shared/hooks";

export function useShopResults({ category, query = "" }: ShopResultsProps) {
  const api = useApiClient();
  const { t, i18n } = useTranslation();
  const client = useQueryClient();
  const { data, isError: failed } = useQuery(offersQuery(api, category));

  function retry() {
    void client.fetchQuery(offersQuery(api.fresh(), category)).catch(() => undefined);
  }

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const terms = query.trim().toLocaleLowerCase().split(/\s+/);
  const matches =
    data?.offers.filter((offer) => {
      const text = [offer.title, offer.seller, offer.brand, offer.variant, offer.merchant]
        .join(" ")
        .toLocaleLowerCase();
      return terms.every((term) => text.includes(term));
    }) ?? [];

  const stale =
    failed ||
    data?.stale ||
    (data?.checkedAt ? now - Date.parse(data.checkedAt) > 15 * 60_000 : true);
  return { t, i18n, data, failed, retry, matches, stale };
}

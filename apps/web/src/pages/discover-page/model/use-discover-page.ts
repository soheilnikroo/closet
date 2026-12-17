import { discoverQuery } from "@closet/shared/state";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { useApiClient } from "@/shared/hooks";

import type { DiscoverViewMode } from "./use-discover-page.types.js";

export function useDiscoverPage() {
  const { t, i18n } = useTranslation();
  const api = useApiClient();
  const client = useQueryClient();
  const { data, error: failure, isFetching } = useQuery(discoverQuery(api));
  const error = failure ? failure.message || t("common.error") : null;
  async function reload() {
    await client.fetchQuery(discoverQuery(api.fresh()));
  }

  const gaps = data?.gaps ?? [];
  const viewMode: DiscoverViewMode =
    !data && !error ? "loading" : data && gaps.length === 0 ? "empty" : "gaps";

  return {
    t,
    i18n,
    reload,
    busy: isFetching,
    error,
    gaps,
    products: data?.products ?? [],
    viewMode,
  };
}

export type { DiscoverViewMode } from "./use-discover-page.types.js";

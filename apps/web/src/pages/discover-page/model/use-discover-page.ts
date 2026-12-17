import { requestErrorMessage } from "@closet/shared/client";
import { discoverQuery } from "@closet/shared/state";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import type { DiscoverViewMode } from "@/pages/discover-page/model/use-discover-page.types.js";
import { useApiClient } from "@/shared/hooks";

export function useDiscoverPage() {
  const { t, i18n } = useTranslation();
  const api = useApiClient();
  const client = useQueryClient();
  const { data, error: failure, isFetching } = useQuery(discoverQuery(api));
  const error = failure ? requestErrorMessage(failure, i18n.language) : null;
  async function reload() {
    await client.fetchQuery(discoverQuery(api.fresh()));
  }

  const gaps = data?.gaps ?? [];
  let viewMode: DiscoverViewMode;
  if (!data && !error) {
    viewMode = "loading";
  } else if (data && gaps.length === 0) {
    viewMode = "empty";
  } else {
    viewMode = "gaps";
  }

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

export type { DiscoverViewMode } from "@/pages/discover-page/model/use-discover-page.types.js";

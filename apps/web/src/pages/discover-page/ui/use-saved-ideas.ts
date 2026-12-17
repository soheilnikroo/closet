import { savedIdeasQuery, toggleSavedIdea } from "@closet/shared/state";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { useApiClient } from "@/shared/hooks";

export function useSavedIdeas() {
  const { t } = useTranslation();
  const api = useApiClient();
  const client = useQueryClient();
  const options = savedIdeasQuery(api);
  const saved = useQuery(options);
  const mutation = useMutation({
    ...toggleSavedIdea(api),
    onSuccess: async (ids) => {
      await client.cancelQueries({ queryKey: options.queryKey });
      client.setQueryData(options.queryKey, ids);
    },
  });
  return {
    saved: saved.data ?? [],
    ready: !!saved.data,
    busy: mutation.isPending,
    toggle: mutation.mutate,
    error: saved.isError || mutation.isError ? t("common.error") : "",
  };
}

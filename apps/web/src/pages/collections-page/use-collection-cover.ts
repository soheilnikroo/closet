import { collectionDetailSchema, type OutfitCollection } from "@closet/shared";
import { useQuery } from "@tanstack/react-query";

import { useApiClient } from "@/shared/hooks";

export function useCollectionCover({ id, count }: OutfitCollection) {
  const api = useApiClient();
  const { data } = useQuery({
    queryKey: ["collection", id, count],
    enabled: count > 0,
    initialData: () =>
      api.cached("/v1/collections/" + id, (payload) => collectionDetailSchema.parse(payload)),
    queryFn: () => api.getCollection(id),
    select: (result) => result.outfits[0]?.outfit.items.slice(0, 3),
  });
  if (count) {
    return data ?? [];
  }
  return [];
}

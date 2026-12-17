import type { ApiClient } from "@/client.js";
import {
  clothingCategoriesResponseSchema,
  clothingItemsResponseSchema,
  preferencesResponseSchema,
  discoverGapsResponseSchema,
  styleProfileResponseSchema,
  shopOffersResponseSchema,
  type ShopCategory,
} from "@/index.js";
import type { ClosetSearch, ClosetState } from "@/state.types.js";

export function createClosetState(set: (change: Partial<ClosetSearch>) => void): ClosetState {
  return {
    query: "",
    filters: {},
    setQuery: (query) => set({ query }),
    setFilters: (filters) => set({ filters }),
    clear: () => set({ query: "", filters: {} }),
  };
}

// The API client already handles offline reads from validated per-account snapshots.
export const queryDefaults = Object.freeze({
  retry: false,
  networkMode: "always",
  refetchOnWindowFocus: false,
});

export function discoverQuery(api: ApiClient) {
  return {
    queryKey: ["discover", "gaps"],
    queryFn: () => api.getDiscoverGaps(),
    initialData: () =>
      api.cached("/v1/discover/gaps", (data) => discoverGapsResponseSchema.parse(data)),
  };
}
export function categoryQuery(api: ApiClient) {
  return {
    queryKey: ["wardrobe", "categories"],
    queryFn: () => api.listCategories(),
    initialData: () =>
      api.cached("/v1/wardrobe/categories", (data) => clothingCategoriesResponseSchema.parse(data)),
    staleTime: 300000,
    initialDataUpdatedAt: 0,
  };
}
export function styleQuery(api: ApiClient) {
  return {
    queryKey: ["profile", "style"],
    queryFn: () => api.getStyleProfile(),
    initialData: () =>
      api.cached("/v1/users/me/style-profile", (data) => styleProfileResponseSchema.parse(data)),
  };
}
export function offersQuery(api: ApiClient, category: ShopCategory) {
  return {
    queryKey: ["offers", category],
    queryFn: () => api.getShopOffers(category),
    initialData: () =>
      api.cached("/v1/discover/offers?category=" + category, (data) =>
        shopOffersResponseSchema.parse(data),
      ),
  };
}

export type { ClosetState } from "@/state.types.js";

export function itemsQuery(api: ApiClient) {
  return {
    queryKey: ["wardrobe", "items"],
    queryFn: () => api.listItems(),
    initialData: () =>
      api.cached("/v1/wardrobe/items", (data) => clothingItemsResponseSchema.parse(data)),
  };
}

export function savedIdeasQuery(api: ApiClient) {
  return {
    queryKey: ["discover", "saved"],
    queryFn: async () => (await api.getPreferences()).preferences.savedDiscoverIds,
    initialData: () =>
      api.cached("/v1/users/me/preferences", (data) => preferencesResponseSchema.parse(data))
        ?.preferences.savedDiscoverIds,
  };
}

// Read the current list inside the mutation so a second tab's additions survive.
export function toggleSavedIdea(api: ApiClient) {
  return {
    networkMode: queryDefaults.networkMode,
    scope: { id: "saved-discover" },
    mutationFn: async (id: string) => {
      const current = (await api.fresh().getPreferences()).preferences.savedDiscoverIds;
      const savedDiscoverIds = current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id];
      const result = await api.updatePreferences({ savedDiscoverIds });
      return result.preferences.savedDiscoverIds;
    },
  };
}

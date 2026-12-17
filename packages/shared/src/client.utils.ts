import type { ApiClient } from "@/client.types.js";
import type { SaveCollectionOutfit } from "@/index.js";

export function isNetworkFailure(error: unknown) {
  if (error instanceof TypeError) {
    return true;
  }
  if (!(error instanceof Error)) {
    return false;
  }
  return error.name === "TimeoutError" || error.name === "AbortError";
}

export function requestDeadline(ms: number) {
  if (typeof AbortSignal.timeout === "function") {
    return AbortSignal.timeout(ms);
  }
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}

export function buildAuthHeader(token: string | null): HeadersInit {
  if (!token) {
    return {};
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function saveFavourite(
  api: ApiClient,
  recommendationId: string,
  t: (key: string, options?: { lng: "en-GB" | "fa-IR" }) => string,
) {
  const { collections } = await api.fresh().listCollections();
  const names = new Set([
    t("deck.favourites", { lng: "en-GB" }),
    t("deck.favourites", { lng: "fa-IR" }),
  ]);
  const found = collections.find((entry) => names.has(entry.name));
  const payload = { recommendationId, action: "like" } satisfies SaveCollectionOutfit;
  if (found) {
    await api.saveCollectionOutfit(found.id, payload);
    return found;
  }
  return (await api.createCollection({ ...payload, name: t("deck.favourites") })).collection;
}

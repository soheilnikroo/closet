import type { ClothingItemsResponse } from "@closet/shared";
import type { ClothingItem } from "@closet/shared";
import { itemsQuery, categoryQuery } from "@closet/shared/state";
import { filterCloset } from "@closet/shared/wardrobe";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

import type { ClosetViewMode } from "@/pages/closet-page/closet-page.types.js";
import type { ReviewDraft } from "@/pages/closet-page/model/use-closet-page.types.js";
import { errorMessage } from "@/pages/closet-page/model/use-closet-page.utils.js";
import type { ManualClothingDraft } from "@/pages/closet-page/ui/closet-add-sheet.types.js";
import type { ReviewGarment } from "@/pages/closet-page/ui/closet-review-sheet.types.js";
import { useApiClient, useDisclosure } from "@/shared/hooks";
import { useClosetStore } from "@/shared/hooks/use-closet-store.js";

export function useClosetPage() {
  const { t, i18n } = useTranslation();
  const api = useApiClient();
  const addSheet = useDisclosure();
  const [searchParams, setSearchParams] = useSearchParams();
  const [presetSlug, setPresetSlug] = useState<string | null>(null);
  const { query, setQuery, filters, setFilters, clear } = useClosetStore();
  const client = useQueryClient();
  const options = itemsQuery(api);
  const itemsResult = useQuery(options);
  const loaded = !itemsResult.isPending;
  const items = itemsResult.data?.items ?? [];
  async function setItems(update: (items: ClothingItem[]) => ClothingItem[]) {
    await client.cancelQueries({ queryKey: options.queryKey });
    client.setQueryData<ClothingItemsResponse>(options.queryKey, (current) => ({
      items: update(current?.items ?? []),
    }));
  }
  const categoriesResult = useQuery(categoryQuery(api));
  const categories = categoriesResult.data?.categories ?? [];
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState<ReviewDraft | null>(null);
  const [selected, setSelected] = useState<ClothingItem | null>(null);
  const [isPending, startTransition] = useTransition();
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!notice) {
      return undefined;
    }
    const timer = setTimeout(() => setNotice(""), 2200);
    return () => clearTimeout(timer);
  }, [notice]);

  async function refresh() {
    clear();
    await client.cancelQueries({ queryKey: options.queryKey });
    await client.fetchQuery(itemsQuery(api.fresh()));
  }

  const addParam = searchParams.get("add");
  const consumedAdd = useRef<string | null>(null);
  const openAdd = addSheet.onOpen;

  useEffect(() => {
    // Route replacement is asynchronous. Do not reopen a dismissed sheet while it settles.
    if (!addParam) {
      consumedAdd.current = null;
      return;
    }
    if (consumedAdd.current === addParam || (addParam !== "new" && categories.length === 0)) {
      return;
    }
    consumedAdd.current = addParam;
    setPresetSlug(addParam);
    openAdd();
    const next = new URLSearchParams(searchParams);
    next.delete("add");
    setSearchParams(next, { replace: true });
  }, [addParam, openAdd, categories.length, searchParams, setSearchParams]);

  async function reload() {
    setError(null);
    try {
      await client.fetchQuery(itemsQuery(api.fresh()));
    } catch (err) {
      setError(t("common.error"));
      throw err;
    }
  }

  function onUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file) {
      return;
    }

    startTransition(async () => {
      setError(null);
      try {
        const uploaded = await api.uploadMedia(file);
        if (uploaded.media.detections.length === 0) {
          setError(t("closet.noDetections"));
          return;
        }
        addSheet.onClose();
        setPresetSlug(null);
        setReview({
          mediaId: uploaded.media.id,
          photo: uploaded.media.contentUrl,
          garments: uploaded.media.detections.map((garment) =>
            Object.assign({}, garment, { accepted: true }),
          ),
        });
      } catch (err) {
        setError(errorMessage(err, t("common.error")));
      }
    });
  }

  function toggleReviewGarment(tempId: string) {
    setReview((current) => {
      if (current) {
        return {
          ...current,
          garments: current.garments.map((garment) =>
            garment.tempId === tempId
              ? Object.assign({}, garment, { accepted: !garment.accepted })
              : garment,
          ),
        };
      }
      return current;
    });
  }

  function confirmReview() {
    if (!review) {
      return;
    }
    const accepted = review.garments.filter((garment) => garment.accepted);
    if (accepted.length === 0) {
      return;
    }

    startTransition(async () => {
      setError(null);
      try {
        await api.confirmMedia(review.mediaId, { garments: accepted });
        setReview(null);
        await refresh();
        setNotice(t("garment.added"));
      } catch (err) {
        setError(errorMessage(err, t("common.error")));
      }
    });
  }

  function createManual(draft: ManualClothingDraft) {
    startTransition(async () => {
      setError(null);
      try {
        const { photoFile, ...fields } = draft;
        const photo = photoFile ? await api.uploadMedia(photoFile, "attach") : null;
        await api.createItem({
          ...fields,
          ...(photo ? { mediaId: photo.media.id } : {}),
          categoryId: draft.categoryId,
          name: draft.name,
          primaryColor: draft.primaryColor,
          colors: [draft.primaryColor],
          seasons: draft.seasons,
          labels: draft.labels,
        });
        setPresetSlug(null);
        addSheet.onClose();
        await refresh();
        setNotice(t("garment.added"));
      } catch (err) {
        setError(errorMessage(err, t("common.error")));
      }
    });
  }

  function seedSamples() {
    startTransition(async () => {
      setError(null);
      try {
        await api.seedSampleCatalog();
        addSheet.onClose();
        await refresh();
        setNotice(t("garment.added"));
      } catch (err) {
        setError(errorMessage(err, t("common.error")));
      }
    });
  }

  function saveSelected(draft: ManualClothingDraft) {
    if (!selected) {
      return;
    }
    startTransition(async () => {
      setError(null);
      try {
        let colors = selected.colors;
        if (selected.primaryColor !== draft.primaryColor) {
          const remaining = selected.colors.filter(
            (color) => color !== draft.primaryColor && color !== selected.primaryColor,
          );
          colors = [draft.primaryColor, ...remaining];
        }
        const { photoFile, ...fields } = draft;
        const photo = photoFile ? await api.uploadMedia(photoFile, "attach") : null;
        const updated = await api.updateItem(selected.id, {
          ...fields,
          colors,
          ...(photo ? { mediaId: photo.media.id } : {}),
        });
        void api
          .fresh()
          .listItems()
          .catch(() => undefined);
        setNotice(t("garment.saved"));
        await setItems((current) =>
          current.map((item) => (item.id === updated.item.id ? updated.item : item)),
        );
        setSelected(null);
      } catch (err) {
        setError(errorMessage(err, t("common.error")));
      }
    });
  }

  function removeSelected() {
    if (!selected) {
      return;
    }
    startTransition(async () => {
      setError(null);
      try {
        await api.deleteItem(selected.id);
        void api
          .fresh()
          .listItems()
          .catch(() => undefined);
        await setItems((current) => current.filter((item) => item.id !== selected.id));
        setSelected(null);
      } catch (err) {
        setError(errorMessage(err, t("common.error")));
      }
    });
  }

  const filtered = filterCloset(items, categories, filters, query, i18n.language, (key, fallback) =>
    t(key, fallback ?? key),
  );
  let viewMode: ClosetViewMode;
  if (!loaded) {
    viewMode = "loading";
  } else if (items.length === 0) {
    viewMode = "empty";
  } else if (filtered.length === 0) {
    viewMode = "filteredEmpty";
  } else {
    viewMode = "grid";
  }

  return {
    t,
    i18n,
    query,
    setQuery,
    reload,
    busy: isPending,
    error:
      error ??
      (itemsResult.error ? errorMessage(itemsResult.error, t("common.error")) : null) ??
      (categoriesResult.error ? errorMessage(categoriesResult.error, t("common.error")) : null),
    items,
    filters,
    setFilters,
    filtered,
    itemCount: items.length,
    viewMode,
    onUpload,
    categories,
    createManual,
    notice,
    presetCategory:
      presetSlug && presetSlug !== "new"
        ? (categories.find((category) => category.slug === presetSlug) ?? null)
        : null,
    openManual: presetSlug !== null,
    clearPreset: () => {
      setError(null);
      setPresetSlug(null);
    },
    seedSamples,
    addSheet: {
      ...addSheet,
      onOpen: () => {
        setNotice("");
        setError(null);
        addSheet.onOpen();
      },
    },
    review,
    closeReview: () => {
      setError(null);
      setReview(null);
    },
    toggleReviewGarment,
    correctReviewGarment: (updated: ReviewGarment) =>
      setReview((current) => {
        if (current) {
          return {
            ...current,
            garments: current.garments.map((g) => (g.tempId === updated.tempId ? updated : g)),
          };
        }
        return null;
      }),
    confirmReview,
    selected,
    openItem: (item: ClothingItem) => {
      setNotice("");
      setError(null);
      setSelected(item);
    },
    closeItem: () => {
      setError(null);
      setSelected(null);
    },
    saveSelected,
    removeSelected,
  };
}

import type { CollectionInput, OutfitCollection } from "@closet/shared";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import type { CollectionPickerProps } from "@/features/collection-picker/collection-picker.types.js";
import { useApiClient } from "@/shared/hooks";

export function useCollectionPicker({ recommendation, action, onSaved }: CollectionPickerProps) {
  const api = useApiClient();
  const { t } = useTranslation();
  const [collections, setCollections] = useState<OutfitCollection[] | null>(null);
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (revision < 0) {
      return undefined;
    }
    let active = true;
    setError("");
    void api
      .listCollections()
      .then((result) => {
        if (active) {
          setCollections(result.collections);
        }
      })
      .catch(() => {
        if (active) {
          setError(t("common.error"));
        }
      });
    return () => {
      active = false;
    };
  }, [api, t, revision]);

  async function save(collection?: OutfitCollection, input?: CollectionInput) {
    if (busy) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (collection) {
        await api.saveCollectionOutfit(collection.id, {
          recommendationId: recommendation.id,
          action,
        });
        onSaved(collection.name, collection.id);
      } else if (input) {
        const result = await api.createCollection({
          ...input,
          recommendationId: recommendation.id,
          action,
        });
        onSaved(result.collection.name, result.collection.id);
      }
    } catch {
      setError(t("common.error"));
    } finally {
      setBusy(false);
    }
  }
  return {
    t,
    collections,
    creating,
    setCreating,
    query,
    setQuery,
    busy,
    error,
    revision,
    setRevision,
    save,
  };
}

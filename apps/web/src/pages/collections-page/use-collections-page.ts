import { collectionsResponseSchema, collectionDetailSchema } from "@closet/shared";
import type { CollectionInput, OutfitCollection, Recommendation } from "@closet/shared";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";

import { useApiClient } from "@/shared/hooks";

export function useCollectionsPage() {
  const { collectionId } = useParams();
  const navigate = useNavigate();
  const [building, setBuilding] = useState(false);
  const { t } = useTranslation();
  const api = useApiClient();
  const initialDetail = collectionId
    ? api.cached(`/v1/collections/${collectionId}`, (data) => collectionDetailSchema.parse(data))
    : undefined;

  const [collections, setCollections] = useState<OutfitCollection[] | null>(
    () =>
      api.cached("/v1/collections", (data) => collectionsResponseSchema.parse(data))?.collections ??
      null,
  );

  const [selected, setSelected] = useState<OutfitCollection | null>(
    initialDetail?.collection ?? null,
  );

  const [outfits, setOutfits] = useState<Recommendation[] | null>(initialDetail?.outfits ?? null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (revision < 0) {
      return undefined;
    }
    let active = true;
    setError("");
    const saved = collectionId
      ? api.cached(`/v1/collections/${collectionId}`, (data) => collectionDetailSchema.parse(data))
      : undefined;
    setOutfits(saved?.outfits ?? null);
    setSelected(saved?.collection ?? null);
    async function load() {
      if (collectionId) {
        const result = await api.getCollection(collectionId);
        if (active) {
          setSelected(result.collection);
          setOutfits(result.outfits);
        }
        return;
      }
      const result = await api.listCollections();
      if (active) {
        setCollections(result.collections);
      }
    }
    void load().catch(() => {
      if (active) {
        setError(t("common.error"));
      }
    });
    return () => {
      active = false;
    };
  }, [api, collectionId, revision, t]);

  async function reload() {
    setError("");
    try {
      if (collectionId) {
        const result = await api.fresh().getCollection(collectionId);
        setSelected(result.collection);
        setOutfits(result.outfits);
      } else {
        const result = await api.fresh().listCollections();
        setCollections(result.collections);
      }
    } catch (err) {
      setError(t("common.error"));
      throw err;
    }
  }

  async function save(input: CollectionInput) {
    if (busy) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (collectionId) {
        await api.updateCollection(collectionId, input);
      } else {
        await api.createCollection(input);
      }
      setEditing(false);
      setRevision(revision + 1);
    } catch {
      setError(t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  const current = selected?.id === collectionId ? selected : null;
  return {
    collectionId,
    navigate,
    building,
    setBuilding,
    t,
    collections,
    outfits,
    editing,
    setEditing,
    busy,
    error,
    revision,
    setRevision,
    reload,
    save,
    current,
  };
}

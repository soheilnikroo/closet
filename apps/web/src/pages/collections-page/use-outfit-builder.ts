import type { ClothingItem } from "@closet/shared";
import { itemsQuery } from "@closet/shared/state";
import { toggleOutfitPiece } from "@closet/shared/wardrobe";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import type { OutfitBuilderProps } from "@/pages/collections-page/outfit-builder.types.js";
import { useApiClient } from "@/shared/hooks";

export function useOutfitBuilder({ collections, target, onSaved }: OutfitBuilderProps) {
  const { t, i18n } = useTranslation();
  const api = useApiClient();
  const navigate = useNavigate();
  const wardrobe = useQuery(itemsQuery(api));
  const items = wardrobe.data?.items;
  const [picked, setPicked] = useState<ClothingItem[]>([]);
  const [slot, setSlot] = useState("");
  const [review, setReview] = useState(false);
  const [destination, setDestination] = useState(target ?? collections[0]?.id ?? "");
  const [collectionName, setCollectionName] = useState(t("studio.outfits"));
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const slots = [...new Set(items?.map((item) => item.slot))];

  function toggle(item: ClothingItem) {
    setPicked((current) => toggleOutfitPiece(current, item));
  }

  const hasDestination = Boolean(destination || collectionName.trim());
  const canContinue = !busy && picked.length >= 2;
  const canSave = canContinue && hasDestination;
  async function save() {
    if (!canSave) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await api.createManualOutfit({
        name: name.trim() || t("studio.mine"),
        itemIds: picked.map((item) => item.id),
        destination: destination ? { id: destination } : { name: collectionName.trim() },
      });
      onSaved(result.collection.id);
    } catch {
      setError(t("common.error"));
    } finally {
      setBusy(false);
    }
  }
  return {
    t,
    i18n,
    navigate,
    items,
    picked,
    canContinue,
    canSave,
    slot,
    setSlot,
    review,
    setReview,
    destination,
    setDestination,
    collectionName,
    setCollectionName,
    name,
    setName,
    busy,
    error: error || (wardrobe.isError ? t("common.error") : ""),
    slots,
    toggle,
    save,
  };
}

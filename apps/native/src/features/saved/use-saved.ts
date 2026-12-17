import type { ClothingItem, OutfitCollection, Recommendation } from "@closet/shared";
import { requestErrorMessage } from "@closet/shared/client";
import { useState } from "react";

import type { SavedProps } from "@/features/saved/saved.types";
import { useSession } from "@/shared/session/session";

export function useSaved({ collections, refresh }: SavedProps) {
  const { c, api, lang, offline } = useSession();
  const [selected, setSelected] = useState<OutfitCollection>();
  const [looks, setLooks] = useState<Recommendation[]>([]);
  const [builder, setBuilder] = useState(false);
  const [picked, setPicked] = useState<ClothingItem[]>([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function open(collection: OutfitCollection) {
    setError("");
    setBusy(true);
    try {
      const detail = await api.getCollection(collection.id);
      setSelected(detail.collection);
      setLooks(detail.outfits);
    } catch (reason) {
      setError(requestErrorMessage(reason, lang));
    } finally {
      setBusy(false);
    }
  }

  const canSave = !offline && !busy && picked.length >= 2;
  async function save() {
    if (!canSave) {
      return;
    }
    setError("");
    setBusy(true);
    try {
      const existing = selected ?? collections.find((entry) => entry.name === c.studio.outfits);
      const destination = existing ? { id: existing.id } : { name: c.studio.outfits };
      const result = await api.createManualOutfit({
        name: name.trim() || c.studio.mine,
        destination,
        itemIds: picked.map((item) => item.id),
      });
      setBuilder(false);
      setPicked([]);
      setName("");
      await refresh();
      await open(result.collection);
    } catch (reason) {
      setError(requestErrorMessage(reason, lang));
    } finally {
      setBusy(false);
    }
  }
  return {
    c,
    lang,
    offline,
    selected,
    setSelected,
    looks,
    builder,
    setBuilder,
    picked,
    setPicked,
    name,
    setName,
    busy,
    canSave,
    error,
    setError,
    open,
    save,
  };
}

import type { OutfitItem } from "@closet/shared";
import { requestErrorMessage } from "@closet/shared/client";
import { useEffect, useState, useTransition } from "react";
import { useTranslation } from "react-i18next";

import type { InteractiveOutfitCardProps } from "@/features/outfit-card/interactive-outfit-card.types.js";
import { saveFavourite } from "@/features/outfit-card/model/save-favourite.js";
import { useLookOverlay } from "@/features/outfit-card/model/use-look-overlay.js";
import type { OutfitSwap } from "@/features/outfit-card/use-interactive-outfit-card.types.js";
import { useApiClient } from "@/shared/hooks";

export function useInteractiveOutfitCard(props: InteractiveOutfitCardProps) {
  const api = useApiClient();
  const { t, i18n } = useTranslation();
  const [collect, setCollect] = useState(false);
  const [swap, setSwap] = useState<OutfitSwap | null>(null);
  const { quiet, reveal } = useLookOverlay(Boolean(props.onAdvance));
  const [choosing, setChoosing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [savedId, setSavedId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    if (!message) {
      return undefined;
    }
    const timer = setTimeout(() => setMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const recommendation =
    swap?.source === props.recommendation.id ? swap.current : props.recommendation;

  const showNotice = Boolean(message || (error && !previewOpen));
  const canUndo = !savedId && !error && swap?.current.id === recommendation.id;
  function undoSwap() {
    if (!canUndo || !swap) {
      return;
    }
    setSwap({ ...swap, current: swap.previous });
    setMessage("");
  }

  function run(action: () => Promise<void>) {
    startTransition(async () => {
      setError("");
      setMessage("");
      setSavedId(null);
      try {
        await action();
      } catch (err) {
        setError(requestErrorMessage(err, i18n.language));
      }
    });
  }

  async function choose(keep: boolean) {
    if (pending || choosing || props.busy) {
      return false;
    }
    setChoosing(true);
    setError("");
    setMessage("");
    setSavedId(null);
    try {
      if (keep) {
        const target = await saveFavourite(api, recommendation.id, t);
        setSavedId(target.id);
        setMessage(t("collections.saved", { name: target.name }));
      } else {
        await api.submitFeedback(recommendation.id, { action: "dislike" });
      }
      return true;
    } catch {
      setError(t("common.error"));
      return false;
    } finally {
      setChoosing(false);
    }
  }

  function replace(entry: OutfitItem) {
    run(async () => {
      const result = await api.replaceItem(recommendation.id, {
        clothingItemId: entry.clothingItemId,
        role: entry.role,
      });
      setSwap({
        source: props.recommendation.id,
        current: result.recommendation,
        previous: recommendation,
      });
      setMessage(t("experience.swapped"));
    });
  }

  function preview(silhouette?: "straight" | "relaxed") {
    setPreviewOpen(true);
    setImage(null);
    run(async () => {
      const preset = silhouette ?? (await api.getPreferences()).preferences.silhouette;
      const result = await api.tryOn({ outfitId: recommendation.outfit.id, silhouette: preset });
      setImage(result.imageUrl);
    });
  }
  return {
    t,
    i18n,
    collect,
    setCollect,
    showNotice,
    canUndo,
    undoSwap,
    quiet,
    reveal,
    choosing,
    pending,
    savedId,
    setSavedId,
    message,
    setMessage,
    error,
    setError,
    previewOpen,
    setPreviewOpen,
    image,
    recommendation,
    choose,
    replace,
    preview,
  };
}

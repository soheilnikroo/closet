/* oxlint-disable jsx-a11y/anchor-is-valid -- Router Link supplies its href from to. */
import { lookExplanation } from "@closet/shared/wardrobe";
import { Link } from "react-router";

import { CollectionPicker } from "@/features/collection-picker/collection-picker.js";
import type { InteractiveOutfitCardProps } from "@/features/outfit-card/interactive-outfit-card.types.js";
import { OutfitCard } from "@/features/outfit-card/outfit-card.js";
import { useInteractiveOutfitCard } from "@/features/outfit-card/use-interactive-outfit-card.js";
import { BottomSheet, Button } from "@/shared/ui";
import { Skeleton } from "@/shared/ui/skeleton.js";

export function InteractiveOutfitCard(props: InteractiveOutfitCardProps) {
  const {
    t,
    i18n,
    collect,
    setCollect,
    swap,
    setSwap,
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
  } = useInteractiveOutfitCard(props);

  return (
    <div className="interactive-look" data-quiet={quiet}>
      {props.onAdvance && (
        <button className="reveal-tools" type="button" aria-label={t("deck.show")} onClick={reveal}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="19" cy="12" r="1.8" />
          </svg>
        </button>
      )}
      <OutfitCard
        next={props.next}
        onAdvance={props.onAdvance}
        onRefill={props.onRefill}
        recommendation={recommendation}
        challenge={props.challenge}
        swipeable={props.swipeable}
        busy={pending || choosing || props.busy}
        onLike={props.onAdvance ? () => choose(true) : undefined}
        onDislike={props.onAdvance ? () => choose(false) : undefined}
        onSave={() => setCollect(true)}
        onReplace={replace}
        onTryOn={() => preview()}
      />
      {(message || (error && !previewOpen)) && (
        <div role={error ? "alert" : "status"} className="look-notice">
          <span>{error || message}</span>
          {savedId && <Link to={"/collections/" + savedId}>{t("collections.view")}</Link>}
          {!savedId && !error && swap && swap.current.id === recommendation.id && (
            <button
              type="button"
              disabled={pending || choosing}
              onClick={() => {
                setSwap({ ...swap, current: swap.previous });
                setMessage("");
              }}
            >
              {t("deck.undo")}
            </button>
          )}
          <button
            type="button"
            aria-label={t("common.close")}
            onClick={() => {
              setMessage("");
              setError("");
            }}
          >
            ×
          </button>
        </div>
      )}
      {collect && (
        <CollectionPicker
          recommendation={recommendation}
          action="save"
          onClose={() => setCollect(false)}
          onSaved={(name, id) => {
            setSavedId(id);
            setCollect(false);
            setMessage(t("collections.saved", { name }));
          }}
        />
      )}
      <BottomSheet
        open={previewOpen}
        title={t("experience.preview")}
        onClose={() => setPreviewOpen(false)}
      >
        <div className="space-y-4">
          {image && (
            <img
              src={image}
              alt={t("experience.previewAlt")}
              className="mx-auto max-h-[50dvh] w-full rounded-3xl"
            />
          )}
          {!image && (
            <div
              role="status"
              aria-busy={pending}
              aria-label={pending ? t("experience.loading") : undefined}
            >
              {pending && <Skeleton className="mx-auto h-[50dvh] w-full rounded-3xl" />}
            </div>
          )}
          <p role="alert" className="text-sm text-error empty:hidden">
            {error}
          </p>
          <p className="text-sm text-on-surface-variant">
            {lookExplanation(recommendation, i18n.language)}
          </p>
          <div className="flex gap-2">
            <Button variant="tonal" disabled={pending} onClick={() => preview("straight")}>
              {t("experience.straight")}
            </Button>
            <Button variant="tonal" disabled={pending} onClick={() => preview("relaxed")}>
              {t("experience.relaxed")}
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}

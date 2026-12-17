import { useTranslation } from "react-i18next";

import type { OutfitActionsProps } from "@/features/outfit-card/ui/outfit-actions.types.js";
export function OutfitActions({
  busy,
  onDislike,
  onLike,
  challenge,
  recommendation,
  onTryOn,
}: OutfitActionsProps) {
  const { t } = useTranslation();
  const logged = challenge?.logged.includes(recommendation.id);
  return (
    <div className="deck-actions" dir="ltr">
      <button
        disabled={busy}
        type="button"
        className="pass-look"
        onClick={() => {
          void onDislike?.();
        }}
        aria-label={t("deck.dislike")}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
        <span dir="auto">{t("deck.dislike")}</span>
      </button>
      {challenge && (
        <button
          type="button"
          className="wear-look"
          disabled={busy || logged}
          onClick={() => challenge.onWear(recommendation)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path
              d={
                logged ? "m4 12 5 5L20 6" : "M9 6a3 3 0 1 1 4.5 2.6Q12 9.5 12 11L2 17v2h20v-2l-10-6"
              }
            />
          </svg>
          <span dir="auto">{t(logged ? "challenge.logged" : "challenge.log")}</span>
        </button>
      )}
      {!challenge && (
        <button
          type="button"
          className="wear-look"
          disabled={busy}
          onClick={onTryOn}
          aria-label={t("experience.preview")}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span dir="auto">{t("deck.preview")}</span>
        </button>
      )}
      <button
        type="button"
        className="keep-look"
        disabled={busy}
        onClick={() => {
          void onLike?.();
        }}
        aria-label={t("today.like")}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path fill="currentColor" d="M12 21 3.8 13C-2 7 6-1 12 6c6-7 14 1 8.2 7Z" />
        </svg>
        <span dir="auto">{t("today.like")}</span>
      </button>
    </div>
  );
}

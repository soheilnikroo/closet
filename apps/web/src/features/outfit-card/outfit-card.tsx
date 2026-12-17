import type { OutfitItem } from "@closet/shared";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useOutfitSwipe } from "@/features/outfit-card/model/use-outfit-swipe.js";
import type { OutfitCardProps } from "@/features/outfit-card/outfit-card.types.js";
import { LookReason } from "@/features/outfit-card/ui/look-reason.js";
import { OutfitActions } from "@/features/outfit-card/ui/outfit-actions.js";
import { OutfitItemsGrid } from "@/features/outfit-card/ui/outfit-items-grid.js";
import { PieceDetails } from "@/features/outfit-card/ui/piece-details.js";
import { SwipeBadges } from "@/features/outfit-card/ui/swipe-badges.js";

export function OutfitCard({
  recommendation,
  next,
  onAdvance,
  onRefill,
  challenge,
  onReplace,
  onTryOn,
  onLike,
  onDislike,
  onSave,
  busy,
  swipeable = true,
}: OutfitCardProps) {
  const { t, i18n } = useTranslation();
  const [selected, setSelected] = useState<OutfitItem | null>(null);
  const queued = swipeable && next && next.id !== recommendation.id ? next : undefined;
  const swipe = useOutfitSwipe({
    enabled: swipeable && !busy,
    onLike,
    onDislike,
    onAdvance,
    onRefill: queued ? undefined : onRefill,
    id: recommendation.id,
  });
  const blocked = busy || swipe.leaving;
  const deck = swipeable && onLike && onDislike;
  return (
    <section
      className={deck ? "look-deck" : "stored-look"}
      data-leaving={swipe.leaving}
      aria-busy={blocked}
    >
      <div className="deck-stack">
        {[recommendation, swipe.reduce ? undefined : queued].map((look, index) => {
          if (!look) {
            return null;
          }
          const active = index === 0;
          return (
            <motion.div
              key={look.id}
              className="look-surface"
              data-look={look.id}
              inert={!active}
              aria-hidden={!active || undefined}
              style={
                active
                  ? {
                      x: swipe.x,
                      rotate: swipe.rotate,
                      scale: 1,
                      zIndex: 1,
                    }
                  : { scale: swipe.scale, zIndex: 0 }
              }
            >
              <div
                className={active ? "drag-area" : "look-preview"}
                {...(active ? swipe.handlers : {})}
              >
                <OutfitItemsGrid
                  items={look.outfit.items}
                  busy={!active || blocked}
                  onInspect={setSelected}
                  showNames={!onReplace}
                />
                {onReplace && !deck ? <p className="swap-tip">{t("deck.tap")}</p> : null}
              </div>
            </motion.div>
          );
        })}
        {deck ? <SwipeBadges x={swipe.x} threshold={swipe.threshold} /> : null}
        <div className="look-tools">
          {onTryOn && (challenge || !deck) ? (
            <button
              type="button"
              disabled={blocked}
              aria-label={t("experience.preview")}
              title={t("experience.preview")}
              onClick={onTryOn}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          ) : null}
          {onSave ? (
            <button
              type="button"
              disabled={blocked}
              aria-label={t("deck.collect")}
              title={t("deck.collect")}
              onClick={onSave}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5ZM9 9h6m-3-3v6" />
              </svg>
            </button>
          ) : null}
        </div>
      </div>
      {deck ? (
        <>
          <span className="sr-only">
            {t("guided.swipe")} {t("deck.tap")}
          </span>
          <LookReason key={recommendation.id} look={recommendation} disabled={blocked} />
          <OutfitActions
            busy={blocked}
            recommendation={recommendation}
            challenge={challenge}
            onTryOn={onTryOn}
            onDislike={() => swipe.decide("dislike")}
            onLike={() => swipe.decide("like")}
          />
        </>
      ) : null}
      {challenge ? (
        <div className="weekly-progress" data-worn={challenge.count > 0} role="status">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v6m-4 1h8" />
          </svg>
          <span>
            {t(challenge.count >= challenge.goal ? "challenge.done" : "challenge.goal", {
              goal: challenge.goal.toLocaleString(i18n.language),
            })}
          </span>
          <bdi>
            {Math.min(challenge.count, challenge.goal).toLocaleString(i18n.language)}/
            {challenge.goal.toLocaleString(i18n.language)}
          </bdi>
        </div>
      ) : null}
      <AnimatePresence>
        {selected ? (
          <PieceDetails
            entry={selected}
            busy={blocked}
            onClose={() => setSelected(null)}
            onReplace={onReplace}
          />
        ) : null}
      </AnimatePresence>
    </section>
  );
}

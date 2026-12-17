import type { OutfitItem } from "@closet/shared";
import { lookExplanation } from "@closet/shared/wardrobe";
import * as motion from "motion/react-m";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { FirstOutfitStepProps } from "@/features/onboarding-flow/ui/onboarding-step.types.js";
import { OutfitItemsGrid } from "@/features/outfit-card/ui/outfit-items-grid.js";
import { PieceDetails } from "@/features/outfit-card/ui/piece-details.js";
import { fadeUp } from "@/shared/lib";
import { Button } from "@/shared/ui";

export function FirstOutfitStep({ busy, t, recommendation, onFeedback }: FirstOutfitStepProps) {
  const { i18n } = useTranslation();
  const [selected, setSelected] = useState<OutfitItem | null>(null);
  return (
    <motion.div key="first_outfit" {...fadeUp}>
      <section className="setup-step">
        <h1>{t("onboarding.firstOutfitTitle")}</h1>
        <details>
          <summary className="min-h-11 cursor-pointer content-center text-sm text-primary">
            {t("today.outfitLabel")}
          </summary>
          <p className="text-sm leading-relaxed text-on-surface-variant">
            {lookExplanation(recommendation, i18n.language)}
          </p>
        </details>
        <OutfitItemsGrid
          items={recommendation.outfit.items}
          busy={busy}
          showNames
          onInspect={setSelected}
        />
        {selected && <PieceDetails entry={selected} onClose={() => setSelected(null)} />}
        <div className="setup-feedback">
          <Button variant="tonal" disabled={busy} onClick={() => onFeedback("dislike")}>
            {t("today.dislike")}
          </Button>
          <Button disabled={busy} onClick={() => onFeedback("like")}>
            {t("today.like")}
          </Button>
          <Button variant="text" disabled={busy} onClick={() => onFeedback("regenerate")}>
            {t("today.tryAnother")}
          </Button>
        </div>
      </section>
    </motion.div>
  );
}

import * as motion from "motion/react-m";
import { useState } from "react";

import type { ReviewStepProps } from "@/features/onboarding-flow/ui/onboarding-step.types.js";
import { fadeUp } from "@/shared/lib";
import { Button, Card } from "@/shared/ui";

export function ReviewStep({ busy, t, detections, onBack, onConfirm }: ReviewStepProps) {
  const [accepted, setAccepted] = useState(detections);
  return (
    <motion.div key="review" {...fadeUp}>
      <Card elevated className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">{t("onboarding.reviewTitle")}</h2>
        <p className="text-sm text-on-surface-variant">{t("onboarding.reviewHint")}</p>
        <ul className="space-y-2">
          {detections.map((garment) => (
            <li
              key={garment.tempId}
              className="rounded-2xl border border-outline-variant/30 bg-surface-container-low px-3 py-2 text-sm"
            >
              <label className="flex min-h-12 items-center gap-3">
                <input
                  type="checkbox"
                  className="size-5 accent-primary"
                  disabled={busy}
                  checked={accepted.includes(garment)}
                  onChange={(event) =>
                    setAccepted(
                      event.target.checked
                        ? [...accepted, garment]
                        : accepted.filter((item) => item !== garment),
                    )
                  }
                />
                {garment.name}
              </label>
            </li>
          ))}
        </ul>
        <Button
          fullWidth
          disabled={busy || accepted.length === 0}
          onClick={() => onConfirm(accepted)}
        >
          {t("onboarding.confirmItems")}
        </Button>
        <Button fullWidth variant="text" disabled={busy} onClick={onBack}>
          {t("closet.back")}
        </Button>
      </Card>
    </motion.div>
  );
}

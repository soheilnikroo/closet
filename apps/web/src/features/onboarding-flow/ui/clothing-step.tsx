import * as motion from "motion/react-m";
import { useState } from "react";

import type { ClothingStepProps } from "@/features/onboarding-flow/ui/onboarding-step.types.js";
import { fadeUp } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { PhotoGuide } from "@/shared/ui/photo-guide.js";

export function ClothingStep({ busy, t, onUpload, onSample, onSkip }: ClothingStepProps) {
  const [guide, setGuide] = useState(false);
  return (
    <motion.div key="clothing" {...fadeUp}>
      <section className="setup-step">
        <h1>{t("onboarding.clothingTitle")}</h1>
        <p>{t("onboarding.clothingHint")}</p>
        <button
          type="button"
          className="setup-upload w-full"
          disabled={busy}
          onClick={() => setGuide(true)}
        >
          <img alt="" src="/catalog/piece-5.webp" />
          <span>
            <svg
              width="22"
              height="22"
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            >
              <path d="M3 7h4l2-3h6l2 3h4v13H3Z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            {t("onboarding.uploadPhotos")}
          </span>
        </button>
        {guide ? <PhotoGuide onPick={onUpload} onClose={() => setGuide(false)} /> : null}
        <Button fullWidth variant="tonal" disabled={busy} onClick={onSample}>
          {t("onboarding.useSample")}
        </Button>
        <Button fullWidth variant="text" disabled={busy} onClick={onSkip}>
          {t("onboarding.addLater")}
        </Button>
      </section>
    </motion.div>
  );
}

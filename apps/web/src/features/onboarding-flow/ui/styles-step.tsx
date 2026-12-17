import * as motion from "motion/react-m";

import { STYLE_OPTIONS } from "@/features/onboarding-flow/onboarding-flow.constants.js";
import type { StylesStepProps } from "@/features/onboarding-flow/ui/onboarding-step.types.js";
import { fadeUp } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { ClothingChoices } from "@/shared/ui/clothing-preference.js";

export function StylesStep({
  busy,
  t,
  styles,
  preference,
  setPreference,
  onToggle,
  onContinue,
  onSkip,
}: StylesStepProps) {
  return (
    <motion.div key="styles" {...fadeUp}>
      <section className="setup-step">
        <h1>{t("onboarding.stylesTitle")}</h1>
        <p>{t("onboarding.stylesHint")}</p>
        <ClothingChoices value={preference} choose={setPreference} disabled={busy} />
        <div className="style-choices">
          {STYLE_OPTIONS.map((option, index) => (
            <button
              type="button"
              disabled={busy}
              key={option.id}
              aria-pressed={styles.includes(option.id)}
              onClick={() => onToggle(option.id)}
            >
              <img alt="" src={"/catalog/piece-" + [1, 0, 10, 8, 5, 4, 6][index] + ".webp"} />
              <span>{t(option.labelKey)}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12l5 5L19 7" />
              </svg>
            </button>
          ))}
        </div>
        <div className="setup-buttons">
          <Button fullWidth size="lg" disabled={busy} onClick={onContinue}>
            {t("common.continue")}
          </Button>
          <Button variant="text" disabled={busy} onClick={onSkip}>
            {t("common.skip")}
          </Button>
        </div>
      </section>
    </motion.div>
  );
}

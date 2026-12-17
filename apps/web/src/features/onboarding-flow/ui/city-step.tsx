import * as motion from "motion/react-m";

import type { CityStepProps } from "@/features/onboarding-flow/ui/onboarding-step.types.js";
import { fadeUp, localeLabel } from "@/shared/lib";
import { Button, Chip } from "@/shared/ui";

export function CityStep({
  busy,
  t,
  language,
  cities,
  cityId,
  onSelect,
  onContinue,
  onSkip,
}: CityStepProps) {
  return (
    <motion.div key="city" {...fadeUp}>
      <section className="setup-step">
        <h1>{t("onboarding.cityTitle")}</h1>
        <p className="text-sm text-on-surface-variant">{t("onboarding.cityHint")}</p>
        <div className="city-choices">
          {cities.map((city) => (
            <Chip
              disabled={busy}
              key={city.id}
              selected={cityId === city.id}
              onClick={() => onSelect(city.id)}
            >
              {localeLabel(language, city.name, city.nameFa)}
            </Chip>
          ))}
        </div>
        <div className="setup-buttons">
          <Button fullWidth size="lg" disabled={busy || !cityId} onClick={onContinue}>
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

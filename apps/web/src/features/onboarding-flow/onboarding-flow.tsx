import { useOnboardingFlow } from "@/features/onboarding-flow/model/use-onboarding-flow.js";
import type { OnboardingFlowProps } from "@/features/onboarding-flow/onboarding-flow.types.js";
import { CityStep } from "@/features/onboarding-flow/ui/city-step.js";
import { ClothingStep } from "@/features/onboarding-flow/ui/clothing-step.js";
import { FirstOutfitStep } from "@/features/onboarding-flow/ui/first-outfit-step.js";
import { ReviewStep } from "@/features/onboarding-flow/ui/review-step.js";
import { StylesStep } from "@/features/onboarding-flow/ui/styles-step.js";
import { Match } from "@/shared/lib";
import { Button, Progress } from "@/shared/ui";

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const flow = useOnboardingFlow({ onComplete });

  if (flow.loading) {
    if (flow.error) {
      return (
        <div role="alert">
          <p>{flow.error}</p>
          <Button onClick={flow.retry}>{flow.t("experience.retry")}</Button>
        </div>
      );
    }
    return <Progress label={flow.t("experience.loading")} />;
  }
  return (
    <div className="setup-flow" data-step={flow.step}>
      <div className="setup-progress">
        {(flow.step === "city" || flow.step === "clothing") && (
          <button
            type="button"
            aria-label={flow.t("welcomeAuth.backStep")}
            disabled={flow.busy}
            onClick={flow.back}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M20 12H4m7-7-7 7 7 7" />
            </svg>
          </button>
        )}
        <Progress className="flex-1" value={flow.progress} label={flow.t("onboarding.title")} />
      </div>
      {flow.error && (
        <p role="alert" className="text-sm text-error">
          {flow.error}
        </p>
      )}
      <Match
        value={flow.step}
        cases={{
          styles: (
            <StylesStep
              busy={flow.busy}
              t={flow.t}
              styles={flow.styles}
              preference={flow.preference}
              setPreference={flow.setPreference}
              onToggle={flow.toggleStyle}
              onContinue={() => flow.saveStyles(false)}
              onSkip={() => flow.saveStyles(true)}
            />
          ),
          city: (
            <CityStep
              busy={flow.busy}
              t={flow.t}
              language={flow.i18n.language}
              cities={flow.cities}
              cityId={flow.cityId}
              onSelect={flow.setCityId}
              onContinue={() => flow.saveCity(false)}
              onSkip={() => flow.saveCity(true)}
            />
          ),
          clothing: (
            <ClothingStep
              busy={flow.busy}
              t={flow.t}
              onUpload={flow.uploadPhotos}
              onSample={flow.loadSampleCatalog}
              onSkip={flow.skipClothing}
            />
          ),
          review: (
            <ReviewStep
              busy={flow.busy}
              t={flow.t}
              detections={flow.detections}
              onConfirm={flow.confirmDetections}
              onBack={flow.back}
            />
          ),
          first_outfit: flow.recommendation && (
            <FirstOutfitStep
              busy={flow.busy}
              t={flow.t}
              recommendation={flow.recommendation}
              onFeedback={flow.sendFeedback}
            />
          ),
        }}
      />
    </div>
  );
}

import { InteractiveOutfitCard } from "@/features/outfit-card/interactive-outfit-card.js";
import { Button } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/page-skeleton.js";

import type { GuidedStylistProps } from "./guided-stylist.types.js";
import { occasions, moods } from "./guided-stylist.utils.js";
import { useGuidedStylist } from "./use-guided-stylist.js";

export function GuidedStylist(props: GuidedStylistProps) {
  const {
    t,
    i18n,
    navigate,
    chat,
    step,
    setStep,
    setOccasion,
    mood,
    index,
    setIndex,
    heading,
    recommendation,
    generate,
  } = useGuidedStylist(props);

  return (
    <div className="guided-stylist" data-step={step}>
      <div className="page-intro">
        <h2 className={step === "looks" ? "sr-only" : ""} ref={heading} tabIndex={-1}>
          {t(
            step === "occasion" ? "guided.where" : step === "mood" ? "guided.mood" : "guided.ready",
          )}
        </h2>
      </div>
      {step !== "looks" ? (
        <>
          <p className="text-sm text-on-surface-variant" role="status">
            {t("guided.step", {
              number: (step === "occasion" ? 1 : 2).toLocaleString(i18n.language),
            })}
          </p>
          <div className="guided-choices">
            {(step === "occasion" ? occasions : moods).map((choice) => (
              <Button
                key={choice}
                variant="tonal"
                size="lg"
                onClick={() => {
                  if (step === "occasion") {
                    setOccasion(choice);
                    setStep("mood");
                  } else {
                    generate(choice);
                  }
                }}
              >
                {t(`guided.choices.${choice}`)}
              </Button>
            ))}
          </div>
          {step === "mood" ? (
            <Button variant="text" onClick={() => setStep("occasion")}>
              {t("guided.back")}
            </Button>
          ) : null}
        </>
      ) : (
        <>
          {chat.error ? (
            <p role="alert" className="text-error">
              {chat.error}
            </p>
          ) : null}
          {chat.busy ? (
            <PageSkeleton variant="outfit" label={t("experience.loading")} />
          ) : recommendation ? (
            <>
              <p className="text-sm text-on-surface-variant">
                {t("guided.count", {
                  number: (index + 1).toLocaleString(i18n.language),
                  total: chat.recommendations.length.toLocaleString(i18n.language),
                })}
              </p>
              <InteractiveOutfitCard
                recommendation={recommendation}
                next={chat.recommendations[index + 1]}
                onAdvance={() => setIndex(index + 1)}
              />
            </>
          ) : (
            <div className="space-y-4 py-6">
              <p>
                {chat.reply && !chat.error && !chat.recommendations.length
                  ? chat.reply
                  : t(
                      chat.error
                        ? "guided.retryHint"
                        : chat.recommendations.length
                          ? "guided.finished"
                          : "guided.noLooks",
                    )}
              </p>
              {!chat.error && !chat.recommendations.length ? (
                <Button
                  fullWidth
                  onClick={() => {
                    void navigate("/closet?add=new");
                  }}
                >
                  {t("closet.add")}
                </Button>
              ) : (
                <Button fullWidth disabled={chat.busy} onClick={() => generate(mood)}>
                  {t("guided.more")}
                </Button>
              )}
            </div>
          )}
          <Button variant="text" disabled={chat.busy} onClick={() => setStep("occasion")}>
            {t("guided.change")}
          </Button>
        </>
      )}
    </div>
  );
}

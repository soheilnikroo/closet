import type { GuidedStylistProps } from "@/features/guided-stylist/guided-stylist.types.js";
import { occasions, moods } from "@/features/guided-stylist/guided-stylist.utils.js";
import { useGuidedStylist } from "@/features/guided-stylist/use-guided-stylist.js";
import { InteractiveOutfitCard } from "@/features/outfit-card/interactive-outfit-card.js";
import { Button } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/page-skeleton.js";

const headings = { occasion: "guided.where", mood: "guided.mood", looks: "guided.ready" };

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
    resultMessage,
    generate,
  } = useGuidedStylist(props);

  return (
    <div className="guided-stylist" data-step={step}>
      <div className="page-intro">
        <h2 className={step === "looks" ? "sr-only" : ""} ref={heading} tabIndex={-1}>
          {t(headings[step])}
        </h2>
      </div>
      {step !== "looks" && (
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
          {step === "mood" && (
            <Button variant="text" onClick={() => setStep("occasion")}>
              {t("guided.back")}
            </Button>
          )}
        </>
      )}
      {step === "looks" && (
        <>
          {chat.error && (
            <p role="alert" className="text-error">
              {chat.error}
            </p>
          )}
          {chat.busy && <PageSkeleton variant="outfit" label={t("experience.loading")} />}
          {!chat.busy && recommendation && (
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
          )}
          {!chat.busy && !recommendation && (
            <div className="space-y-4 py-6">
              <p>{resultMessage}</p>
              {!chat.error && !chat.recommendations.length && (
                <Button
                  fullWidth
                  onClick={() => {
                    void navigate("/closet?add=new");
                  }}
                >
                  {t("closet.add")}
                </Button>
              )}
              {(chat.error || chat.recommendations.length > 0) && (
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

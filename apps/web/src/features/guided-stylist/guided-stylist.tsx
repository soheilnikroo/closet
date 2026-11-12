import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslation } from "react-i18next";

import { CollectionPicker } from "@/features/collection-picker/collection-picker.js";
import { ShopSuggestions } from "@/features/shop-suggestions/shop-suggestions.js";
import { useStylistChat } from "@/features/stylist-chat-sheet/model/use-stylist-chat.js";
import { ChatRecommendations } from "@/features/stylist-chat-sheet/ui/chat-recommendations.js";
import { useApiClient } from "@/shared/hooks";
import { Button } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/skeleton.js";

const occasions = ["everyday", "work", "university", "party"] as const;
const moods = ["casual", "minimal", "classic", "sporty"] as const;
export function GuidedStylist({ inspiration = "" }: { inspiration?: string }) {
  const { t, i18n } = useTranslation();
  const api = useApiClient();
  const [showShop, setShowShop] = useState(false);
  const chat = useStylistChat();
  const [step, setStep] = useState<"occasion" | "mood" | "looks">("occasion");
  const [occasion, setOccasion] = useState("everyday");
  const [mood, setMood] = useState("casual");
  const [index, setIndex] = useState(0);
  const [collect, setCollect] = useState<"like" | "save" | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: step === "looks" });
  }, [step]);
  const recommendation = chat.recommendations[index];
  function generate(style: string) {
    setMood(style);
    setIndex(0);
    setStep("looks");
    setError("");
    setNotice("");
    chat.send(
      `Suggest outfits from my own wardrobe for ${occasion}. My preferred style is ${style}.${inspiration ? ` Inspiration: ${inspiration.slice(0, 400)}.` : ""}`,
    );
  }
  function skip() {
    if (!recommendation || pending) {
      return;
    }
    startTransition(async () => {
      setError("");
      try {
        await api.submitFeedback(recommendation.id, { action: "dislike" });
        setIndex(index + 1);
      } catch {
        setError(t("common.error"));
      }
    });
  }
  return (
    <div className="guided-stylist space-y-5">
      <div className="page-intro">
        <p className="eyebrow">{t(step === "looks" ? "guided.yourLooks" : "guided.eyebrow")}</p>
        <h2 ref={heading} tabIndex={-1}>
          {t(
            step === "occasion" ? "guided.where" : step === "mood" ? "guided.mood" : "guided.ready",
          )}
        </h2>
        <p className="intro-description">{t(step === "looks" ? "guided.swipe" : "guided.hint")}</p>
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
          <p role="alert" className="text-error empty:hidden">
            {error || chat.error}
          </p>
          <p role="status" className="text-primary empty:hidden">
            {notice}
          </p>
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
              <ChatRecommendations
                key={recommendation.id}
                recommendations={[recommendation]}
                busy={pending}
                onLike={() => setCollect("like")}
                onSave={() => setCollect("save")}
                onDislike={skip}
                onRegenerate={() => generate(mood)}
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
              <Button fullWidth disabled={chat.busy} onClick={() => generate(mood)}>
                {t("guided.more")}
              </Button>
            </div>
          )}
          {!chat.busy ? (
            <Button
              variant="text"
              aria-expanded={showShop}
              onClick={() => {
                setShowShop(!showShop);
              }}
              className="inline-flex min-h-12 items-center text-sm text-primary"
            >
              {t("shopping.complete")} ↗
            </Button>
          ) : null}
          {showShop && !chat.busy ? <ShopSuggestions /> : null}
          <Button
            variant="text"
            disabled={chat.busy || pending}
            onClick={() => setStep("occasion")}
          >
            {t("guided.change")}
          </Button>
        </>
      )}
      {collect && recommendation ? (
        <CollectionPicker
          recommendation={recommendation}
          action={collect}
          onClose={() => setCollect(null)}
          onSaved={(name) => {
            setCollect(null);
            setNotice(t("collections.saved", { name }));
            setIndex(index + 1);
          }}
        />
      ) : null}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import type { GuidedStylistProps } from "@/features/guided-stylist/guided-stylist.types.js";
import { useStylistChat } from "@/features/stylist-chat-sheet/model/use-stylist-chat.js";

export function useGuidedStylist({ inspiration = "" }: GuidedStylistProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const chat = useStylistChat();
  const [step, setStep] = useState<"occasion" | "mood" | "looks">("occasion");
  const [occasion, setOccasion] = useState("everyday");
  const [mood, setMood] = useState("casual");
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: step === "looks" });
  }, [step]);

  const recommendation = chat.recommendations[index];
  let resultMessage = chat.reply || t("guided.noLooks");
  if (chat.error) {
    resultMessage = t("guided.retryHint");
  } else if (chat.recommendations.length > 0) {
    resultMessage = t("guided.finished");
  }

  function generate(style: string) {
    setMood(style);
    setIndex(0);
    setStep("looks");

    const persian = i18n.language.startsWith("fa");
    const prompt = t("stylistRequest.prompt", {
      occasion: persian ? t("guided.choices." + occasion) : occasion,
      style: persian ? t("onboarding.styles." + style) : style,
    });
    const idea = inspiration.slice(0, 400);
    const context = idea ? t("stylistRequest.inspiration", { idea }) : "";
    chat.send([prompt, context].filter(Boolean).join(" "));
  }
  return {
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
  };
}

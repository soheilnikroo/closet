import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { useStylistChat } from "@/features/stylist-chat-sheet/model/use-stylist-chat.js";

import type { GuidedStylistProps } from "./guided-stylist.types.js";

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

  function generate(style: string) {
    setMood(style);
    setIndex(0);
    setStep("looks");

    chat.send(
      `Suggest outfits from my own wardrobe for ${occasion}. My preferred style is ${style}.${inspiration ? ` Inspiration: ${inspiration.slice(0, 400)}.` : ""}`,
    );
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
    generate,
  };
}

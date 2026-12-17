import type { DetectedGarment, Recommendation, StyleTag } from "@closet/shared";
import { requestErrorMessage } from "@closet/shared/client";
import { hasOutfitBasics, type ClothingPreference } from "@closet/shared/wardrobe";
import { useState, useTransition, useEffect, useEffectEvent } from "react";
import { useTranslation } from "react-i18next";

import { STEP_PROGRESS } from "@/features/onboarding-flow/onboarding-flow.constants.js";
import type {
  OnboardingFlowProps,
  OnboardingStep,
} from "@/features/onboarding-flow/onboarding-flow.types.js";
import { saveFavourite } from "@/features/outfit-card/model/save-favourite.js";
import { useApiClient } from "@/shared/hooks";
import { acceptDetectedGarments } from "@/shared/lib";
import { localizeDetection } from "@/shared/lib/localize-detection.js";

const previousStep = {
  city: "styles",
  clothing: "city",
  review: "clothing",
} satisfies Partial<Record<OnboardingStep, OnboardingStep>>;

export function useOnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { t, i18n } = useTranslation();
  const api = useApiClient();
  const [step, setStep] = useState<OnboardingStep>("styles");
  const [preference, setPreference] = useState<ClothingPreference>("all");
  const [styles, setStyles] = useState<StyleTag[]>([]);
  const [cities, setCities] = useState<Array<{ id: string; name: string; nameFa: string }>>([]);
  const [cityId, setCityId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mediaId, setMediaId] = useState<string | null>(null);
  const [detections, setDetections] = useState<DetectedGarment[]>([]);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [isPending, startTransition] = useTransition();
  const finish = useEffectEvent(onComplete);
  const resumeFailed = useEffectEvent(() => setError(t("common.error")));
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    async function resume() {
      const { profile } = await api.fresh().getProfile();
      if (!active) {
        return;
      }
      const next = profile.onboardingStep;
      if (profile.onboardingCompleted) {
        finish();
        return;
      }
      setCityId(profile.cityId);
      if (next === "welcome") {
        return;
      }
      const [{ styleProfile }, list] = await Promise.all([api.getStyleProfile(), api.listCities()]);
      if (!active) {
        return;
      }
      setPreference(styleProfile.clothingPreference ?? "all");
      setStyles(styleProfile.preferredStyles);
      setCities(list);
      if (next === "first_outfit" || next === "feedback") {
        const { primary } = await api.getToday();
        if (!active) {
          return;
        }
        if (primary) {
          setRecommendation(primary);
          setStep("first_outfit");
          return;
        }
      }
      // A pending photo must be selected again after a reload.
      setStep(next === "styles" || next === "city" ? next : "clothing");
    }
    void resume()
      .then(() => {
        if (active) {
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          resumeFailed();
        }
      });
    return () => {
      active = false;
    };
  }, [api, attempt]);
  function back() {
    if (step === "styles" || step === "first_outfit") {
      return;
    }
    const target = previousStep[step];
    startTransition(async () => {
      setError(null);
      try {
        await persistStep(target);
        setStep(target);
      } catch {
        setError(t("common.error"));
      }
    });
  }

  async function persistStep(next: OnboardingStep | "done", completed = false) {
    await api.updateProfile({
      onboardingStep: completed ? "done" : next,
      onboardingCompleted: completed,
      preferredLanguage: i18n.language.startsWith("fa") ? "fa-IR" : "en-GB",
    });
  }

  function toggleStyle(style: StyleTag) {
    setStyles((current) => {
      if (current.includes(style)) {
        return current.filter((entry) => entry !== style);
      }
      return [...current, style];
    });
  }

  function saveStyles(skip = false) {
    startTransition(async () => {
      setError(null);
      try {
        if (!skip) {
          await api.updateStyleProfile({ preferredStyles: styles, clothingPreference: preference });
        }
        const cityList = await api.listCities();
        setCities(cityList);
        await persistStep("city");
        setStep("city");
      } catch (err) {
        setError(requestErrorMessage(err, i18n.language));
      }
    });
  }

  function saveCity(skip = false) {
    startTransition(async () => {
      setError(null);
      try {
        if (!skip && cityId) {
          await api.updateProfile({ cityId });
        }
        await persistStep("clothing");
        setStep("clothing");
      } catch (err) {
        setError(requestErrorMessage(err, i18n.language));
      }
    });
  }

  function uploadPhotos(files: FileList | null) {
    const file = files?.item(0);
    if (!file) {
      return;
    }

    startTransition(async () => {
      setError(null);
      try {
        const uploaded = await api.uploadMedia(file);
        if (!uploaded.media.detections.length) {
          setError(t("closet.noDetections"));
          return;
        }
        setMediaId(uploaded.media.id);
        setDetections(
          uploaded.media.detections.map((garment) => localizeDetection(garment, i18n.language)),
        );
        await persistStep("review");
        setStep("review");
      } catch (err) {
        setError(requestErrorMessage(err, i18n.language));
      }
    });
  }

  async function generateFirstOutfit() {
    const result = await api.createRecommendations({ regenerate: true });
    setRecommendation(result.primary);
    await persistStep("first_outfit");
    setStep("first_outfit");
  }

  function loadSampleCatalog() {
    startTransition(async () => {
      setError(null);
      try {
        await api.seedSampleCatalog();
        await generateFirstOutfit();
      } catch (err) {
        setError(requestErrorMessage(err, i18n.language));
      }
    });
  }

  function confirmDetections(accepted: DetectedGarment[]) {
    if (!mediaId) {
      return;
    }

    startTransition(async () => {
      setError(null);
      try {
        await api.confirmMedia(mediaId, {
          garments: acceptDetectedGarments(accepted),
        });
        setMediaId(null);
        setStep("clothing");
        const { items } = await api.listItems();
        const slots = new Set(items.map((item) => item.slot));
        if (hasOutfitBasics(slots)) {
          await generateFirstOutfit();
        } else {
          await persistStep("done", true);
          onComplete();
        }
      } catch (err) {
        setError(requestErrorMessage(err, i18n.language));
      }
    });
  }

  function sendFeedback(action: "like" | "dislike" | "regenerate") {
    if (!recommendation) {
      return;
    }

    startTransition(async () => {
      setError(null);
      try {
        if (action === "regenerate") {
          const result = await api.createRecommendations({ regenerate: true });
          setRecommendation(result.primary);
          return;
        }
        if (action === "like") {
          await saveFavourite(api, recommendation.id, t);
        } else {
          await api.submitFeedback(recommendation.id, { action });
        }
        await persistStep("done", true);
        onComplete();
      } catch (err) {
        setError(requestErrorMessage(err, i18n.language));
      }
    });
  }

  return {
    t,
    i18n,
    step,
    progress: STEP_PROGRESS[step],
    busy: isPending,
    error,
    styles,
    preference,
    setPreference,
    toggleStyle,
    cities,
    cityId,
    setCityId,
    detections,
    recommendation,
    saveStyles,
    saveCity,
    uploadPhotos,
    loadSampleCatalog,
    skipClothing: () =>
      startTransition(async () => {
        setError(null);
        try {
          await persistStep("done", true);
          onComplete();
        } catch {
          setError(t("common.error"));
        }
      }),
    confirmDetections,
    loading,
    retry: () => {
      setError(null);
      setAttempt(attempt + 1);
    },
    back,
    sendFeedback,
  };
}

import { todayResponseSchema, occasionsResponseSchema, meResponseSchema } from "@closet/shared";
import type { Occasion, Recommendation, TodayResponse } from "@closet/shared";
import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslation } from "react-i18next";

import type { Celebration, PendingBatch } from "@/pages/today-page/model/use-today-page.types.js";
import type { TodayViewMode } from "@/pages/today-page/today-page.types.js";
import { useApiClient } from "@/shared/hooks";
import type { CelebrationKind } from "@/shared/ui";

export function useTodayPage() {
  const { t, i18n } = useTranslation();
  const api = useApiClient();
  const [displayName, setDisplayName] = useState(() => {
    const name =
      api
        .cached("/v1/users/me", (payload) => meResponseSchema.parse(payload))
        ?.user.displayName?.trim() ?? "";
    if (name.toLowerCase() === "my closet") {
      return "";
    }
    return name.split(/\s+/)[0] ?? "";
  });
  const [data, setData] = useState<TodayResponse | null>(
    () => api.cached("/v1/styling/today", (payload) => todayResponseSchema.parse(payload)) ?? null,
  );
  const [occasions, setOccasions] = useState<Occasion[]>(
    () =>
      api.cached("/v1/occasions", (payload) => occasionsResponseSchema.parse(payload))?.occasions ??
      [],
  );
  const [error, setError] = useState<string | null>(null);
  const [selectedOccasion, setSelectedOccasion] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [celebration, setCelebration] = useState<Celebration>({
    open: false,
    kind: "success",
    label: "",
  });

  useEffect(() => {
    let cancelled = false;
    startTransition(async () => {
      setError(null);
      try {
        const [today, occasionList] = await Promise.all([api.getToday(), api.listOccasions()]);
        if (cancelled) {
          return;
        }
        setData(today);
        setOccasions(occasionList.occasions);
      } catch {
        if (!cancelled) {
          setError(t("common.error"));
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [api, t]);

  useEffect(() => {
    let active = true;
    void api
      .getMe()
      .then(({ user }) => {
        if (active) {
          const name = user.displayName?.trim() ?? "";
          setDisplayName(name.toLowerCase() === "my closet" ? "" : (name.split(/\s+/)[0] ?? ""));
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [api]);
  async function reload() {
    setError(null);
    try {
      const [today, occasionList] = await Promise.all([
        api.fresh().getToday(),
        api.fresh().listOccasions(),
      ]);
      setData(today);
      setOccasions(occasionList.occasions);
      setSelectedOccasion(null);
    } catch (err) {
      setError(t("common.error"));
      throw err;
    }
  }

  function celebrate(kind: CelebrationKind, label: string) {
    setCelebration({ open: true, kind, label });
  }

  function dismissCelebration() {
    setCelebration((current) => ({ ...current, open: false }));
  }

  const goal = Math.min(6, data?.wardrobeItemCount || 6);
  const recent = data?.recentPieceIds ?? [];
  const [logged, setLogged] = useState<string[]>([]);
  function logWear(rec: Recommendation) {
    startTransition(async () => {
      setError(null);
      try {
        await api.submitFeedback(rec.id, { action: "worn" });
        const pieces = [
          ...new Set([...recent, ...rec.outfit.items.map((entry) => entry.clothingItemId)]),
        ];
        setData((current) => (current ? { ...current, recentPieceIds: pieces } : null));
        setLogged((current) => [...current, rec.id]);
        celebrate(
          "success",
          t(recent.length < goal && pieces.length >= goal ? "challenge.done" : "challenge.success"),
        );
      } catch {
        setError(t("common.error"));
      }
    });
  }

  const pendingBatch = useRef<PendingBatch | null>(null);
  function queueBatch(id: string) {
    if (pendingBatch.current?.id === id) {
      return pendingBatch.current.ready;
    }
    const ready = api
      .createRecommendations({
        regenerate: true,
        occasionSlug: selectedOccasion ?? undefined,
      })
      .then((result) => {
        setData((current) => {
          if (current && current.primary?.id === id) {
            return { ...current, alternatives: [result.primary, ...result.alternatives] };
          }
          return current;
        });
        return true;
      })
      .catch(() => {
        if (pendingBatch.current?.id === id) {
          pendingBatch.current = null;
        }
        return false;
      });
    pendingBatch.current = { id, ready };
    return ready;
  }

  function advance() {
    setData((current) => {
      const next = current?.alternatives[0];
      if (current && next) {
        return { ...current, primary: next, alternatives: current.alternatives.slice(1) };
      }
      return current;
    });
    // Once the last card becomes visible, prepare just one batch behind it.
    const next = data?.alternatives[0];
    if (next && data?.alternatives.length === 1) {
      void queueBatch(next.id);
    }
  }

  async function refill() {
    setError(null);
    const ready = data?.primary && (await queueBatch(data.primary.id));
    if (!ready) {
      setError(t("common.error"));
      return false;
    }
    return true;
  }

  async function regenerate(occasionSlug?: string | null) {
    setError(null);
    try {
      const result = await api.createRecommendations({
        regenerate: true,
        occasionSlug: occasionSlug ?? undefined,
      });
      setSelectedOccasion(occasionSlug ?? null);
      setData((current) => ({
        recentPieceIds: current?.recentPieceIds,
        primary: result.primary,
        alternatives: result.alternatives,
        weather: current?.weather ?? result.primary.weather ?? null,
        wardrobeItemCount: current?.wardrobeItemCount ?? 0,
        message: null,
      }));
    } catch {
      setError(t("common.error"));
    }
  }

  function selectOccasion(slug: string) {
    const next = selectedOccasion === slug ? null : slug;
    startTransition(() => regenerate(next));
  }

  const primary = data?.primary ?? null;
  const weather = data?.weather ?? null;
  let viewMode: TodayViewMode;
  if (!data && !error) {
    viewMode = "loading";
  } else if (data?.message) {
    viewMode = "message";
  } else if (!isPending && !primary) {
    viewMode = "empty";
  } else {
    viewMode = "outfit";
  }

  return {
    t,
    i18n,
    displayName,
    challenge: { goal, count: recent.length, logged, onWear: logWear },
    reload,
    busy: isPending,
    error,
    weather,
    occasions: occasions,
    selectedOccasion,
    selectOccasion,
    viewMode,
    message: data?.message ?? null,
    primary,
    next: data?.alternatives[0],
    advance,
    refill,
    celebration,
    dismissCelebration,
  };
}

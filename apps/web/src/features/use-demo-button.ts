import { useState, useTransition } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { useApiClient } from "@/shared/hooks";

export function useDemoButton() {
  const api = useApiClient();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState("");
  function startDemo() {
    startTransition(async () => {
      setError("");
      try {
        await api.seedDemo();
        await api.updatePreferences({
          locale: i18n.language.startsWith("fa") ? "fa-IR" : "en-GB",
        });
        await navigate("/today");
      } catch {
        setError(t("common.error"));
      }
    });
  }
  return { startDemo, t, busy, error };
}

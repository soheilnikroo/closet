import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { DemoWelcomeProps } from "@/features/auth-welcome/demo-welcome.types.js";
import { buildSignInHref, buildSignUpHref } from "@/shared/config";
import { createDemoProfile, demoProfiles, openDemoProfile } from "@/shared/lib/demo-session.js";

export function useDemoWelcome({ signup, redirectTo }: DemoWelcomeProps) {
  const { t, i18n } = useTranslation();
  const [profiles] = useState(demoProfiles);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function enter(id?: string) {
    if (busy) {
      return;
    }
    if (!id && !name.trim()) {
      setError(t("welcomeAuth.required"));
      return;
    }
    if (!id && profiles.some((entry) => entry.name.toLowerCase() === name.trim().toLowerCase())) {
      setError(t("welcomeAuth.exists"));
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (id) {
        await openDemoProfile(id, redirectTo);
      } else {
        await createDemoProfile(name.trim(), i18n.language, redirectTo);
      }
    } catch {
      setBusy(false);
      setError(t("common.error"));
    }
  }

  const signInTarget = redirectTo === "/onboarding" ? "/today" : redirectTo;
  const other = signup ? buildSignInHref(signInTarget) : buildSignUpHref(redirectTo);
  return { t, i18n, profiles, name, setName, busy, error, setError, enter, other };
}

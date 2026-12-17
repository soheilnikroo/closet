import { useAuth, useClerk } from "@clerk/clerk-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import {
  SIGN_UP_CONTINUE_PATH,
  SSO_CALLBACK_TIMEOUT_MS,
} from "@/features/auth-gate/sso-callback-panel.constants.js";
import type { SsoCallbackPanelProps } from "@/features/auth-gate/sso-callback-panel.types.js";
import { runRedirectCallback } from "@/features/auth-gate/sso-callback-panel.utils.js";

export function useSsoCallbackPanel({ fallbackRedirectUrl }: SsoCallbackPanelProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const clerk = useClerk();
  const { isLoaded, isSignedIn } = useAuth();
  const [failed, setFailed] = useState(false);
  const [configBlocked, setConfigBlocked] = useState(false);

  useEffect(() => {
    const stopped = failed || configBlocked;
    if (!isLoaded || isSignedIn || stopped) {
      return undefined;
    }

    let active = true;
    const timeout = window.setTimeout(() => {
      if (active) {
        setFailed(true);
      }
    }, SSO_CALLBACK_TIMEOUT_MS);

    void runRedirectCallback(clerk, fallbackRedirectUrl).then((outcome) => {
      if (!active) {
        return;
      }
      window.clearTimeout(timeout);
      if (outcome === "signed-in" || outcome === "idle") {
        return;
      }
      if (outcome === "config-blocked") {
        setConfigBlocked(true);
        return;
      }
      if (outcome === "continue") {
        void navigate(SIGN_UP_CONTINUE_PATH, { replace: true });
        return;
      }
      setFailed(true);
    });

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [clerk, configBlocked, failed, fallbackRedirectUrl, isLoaded, isSignedIn, navigate]);
  return { t, navigate, isLoaded, isSignedIn, failed, configBlocked };
}

import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { ProfileIdentityProps } from "@/pages/settings-page/profile-identity.types.js";
import { useApiClient } from "@/shared/hooks";
import { demoProfiles, guestId, rememberDemoProfile } from "@/shared/lib/demo-session.js";
import { useOfflineAccount, useOfflineOnly } from "@/shared/lib/offline/offline-context.js";

export function useProfileIdentity({ onChange }: ProfileIdentityProps) {
  const { t } = useTranslation();
  const api = useApiClient();
  const account = useOfflineAccount();
  const offline = useOfflineOnly();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    const value = draft.trim();
    if (busy || !value) {
      return;
    }
    if (
      account &&
      account !== guestId &&
      demoProfiles().some((p) => p.id !== account && p.name.toLowerCase() === value.toLowerCase())
    ) {
      setError(t("welcomeAuth.exists"));
      return;
    }
    setBusy(true);
    try {
      await api.updateMe({ displayName: value });
      if (account && account !== guestId) {
        rememberDemoProfile({ id: account, name: value });
      }
      onChange(value);
      setOpen(false);
    } catch {
      setError(t("common.error"));
    } finally {
      setBusy(false);
    }
  }
  return { t, offline, open, setOpen, draft, setDraft, busy, error, setError, save };
}

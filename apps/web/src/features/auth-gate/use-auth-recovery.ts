import { useClerk } from "@clerk/clerk-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import { resetClerkAuthAttempts } from "@/features/auth-gate/reset-clerk-auth-attempts.js";
import { SIGN_IN_PATH, SIGN_UP_PATH } from "@/features/auth-gate/sso-callback-panel.constants.js";

export function useAuthRecovery() {
  const navigate = useNavigate();
  const clerk = useClerk();
  const [busy, setBusy] = useState(false);
  async function goFresh(path: string) {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      await resetClerkAuthAttempts(clerk);
      await navigate(path, { replace: true });
    } finally {
      setBusy(false);
    }
  }
  return {
    busy,
    signIn: () => void goFresh(SIGN_IN_PATH),
    signUp: () => void goFresh(SIGN_UP_PATH),
  };
}

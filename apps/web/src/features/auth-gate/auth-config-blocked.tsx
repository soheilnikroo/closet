import { useTranslation } from "react-i18next";

import { AuthRecoveryCard } from "@/features/auth-gate/auth-recovery-card.js";
import { useAuthRecovery } from "@/features/auth-gate/use-auth-recovery.js";

/**
 * Shown when a prior Google OAuth attempt is stuck. Offers email/password paths
 * after clearing the abandoned Clerk sign-up.
 */
export function AuthConfigBlocked() {
  const { t } = useTranslation();
  const { busy, signIn, signUp } = useAuthRecovery();
  return (
    <AuthRecoveryCard
      title={t("auth.configBlockedTitle")}
      body={t("auth.configBlockedBody")}
      primaryLabel={busy ? t("auth.loading") : t("auth.continueWithEmail")}
      secondaryLabel={t("auth.trySignInAgain")}
      onPrimary={signUp}
      onSecondary={signIn}
    />
  );
}

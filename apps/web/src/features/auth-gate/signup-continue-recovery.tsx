import { useTranslation } from "react-i18next";

import { AuthRecoveryCard } from "@/features/auth-gate/auth-recovery-card.js";
import { useAuthRecovery } from "@/features/auth-gate/use-auth-recovery.js";

/** Escape hatch when Clerk continue loops with no remaining fields. */
export function SignUpContinueRecovery() {
  const { t } = useTranslation();
  const { busy, signIn, signUp } = useAuthRecovery();
  return (
    <AuthRecoveryCard
      title={t("auth.signUpStuckTitle")}
      body={t("auth.signUpStuckBody")}
      primaryLabel={busy ? t("auth.loading") : t("auth.trySignInAgain")}
      secondaryLabel={t("auth.continueWithEmail")}
      onPrimary={signIn}
      onSecondary={signUp}
    />
  );
}

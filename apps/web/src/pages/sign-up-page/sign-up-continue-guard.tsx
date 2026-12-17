import { SignUp } from "@clerk/clerk-react";

import { AuthLoading } from "@/features/auth-gate/auth-loading.js";
import { SignUpContinueRecovery } from "@/features/auth-gate/signup-continue-recovery.js";
import { authAppearance } from "@/features/auth-welcome/auth-appearance.js";
import { AuthWelcome } from "@/features/auth-welcome/auth-welcome.js";
import type { SignUpContinueGuardProps } from "@/pages/sign-up-page/sign-up-continue-guard.types.js";
import { useSignUpContinueGuard } from "@/pages/sign-up-page/use-sign-up-continue-guard.js";
import { buildSignInHref } from "@/shared/config";

export function SignUpContinueGuard(props: SignUpContinueGuardProps) {
  const { fallbackRedirectUrl } = props;
  const { isLoaded, showRecovery } = useSignUpContinueGuard(props);

  if (!isLoaded) {
    return <AuthLoading />;
  }

  if (showRecovery) {
    return <SignUpContinueRecovery />;
  }

  return (
    <AuthWelcome signup>
      <div id="clerk-captcha" />
      <SignUp
        appearance={authAppearance}
        routing="path"
        path="/sign-up"
        signInUrl={buildSignInHref(fallbackRedirectUrl)}
        fallbackRedirectUrl={fallbackRedirectUrl}
      />
    </AuthWelcome>
  );
}

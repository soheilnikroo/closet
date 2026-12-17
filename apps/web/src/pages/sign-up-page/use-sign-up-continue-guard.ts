import { useClerk, useSignUp } from "@clerk/clerk-react";
import { useEffect, useRef, useState } from "react";

import { completeStuckSignUp } from "@/features/auth-gate/complete-stuck-signup.js";
import { isSatisfiedIncompleteSignUp } from "@/features/auth-gate/is-satisfied-incomplete-signup.js";
import type { SignUpContinueGuardProps } from "@/pages/sign-up-page/sign-up-continue-guard.types.js";

export function useSignUpContinueGuard({ fallbackRedirectUrl }: SignUpContinueGuardProps) {
  const { isLoaded, signUp } = useSignUp();
  const clerk = useClerk();
  const started = useRef(false);
  const mounted = useRef(true);
  const [showRecovery, setShowRecovery] = useState(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    const alreadyHandled = started.current || showRecovery;
    if (!isLoaded || !signUp || alreadyHandled) {
      return undefined;
    }
    if (!isSatisfiedIncompleteSignUp(signUp)) {
      return undefined;
    }

    started.current = true;

    void completeStuckSignUp(clerk, signUp).then((result) => {
      if (!mounted.current) {
        return;
      }
      if (result.ok) {
        window.location.assign(fallbackRedirectUrl);
        return;
      }
      setShowRecovery(true);
    });

    return undefined;
  }, [clerk, fallbackRedirectUrl, isLoaded, showRecovery, signUp]);
  return { isLoaded, showRecovery };
}

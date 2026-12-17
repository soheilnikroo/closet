import { ClerkProvider } from "@clerk/clerk-react";
import { MotionConfig, LazyMotion, domAnimation } from "motion/react";
import { I18nextProvider } from "react-i18next";

import { AccountState } from "@/app/providers/account-state.js";
import type { AppProvidersProps } from "@/app/providers/app-providers.types.js";
import { ClerkTokenBridge } from "@/app/providers/clerk-token-bridge.js";
import { useAppProviders } from "@/app/providers/use-app-providers.js";
import { AuthTokenContext } from "@/shared/hooks";
import { i18n, POST_AUTH_REDIRECT } from "@/shared/index.js";
import { OfflineAccountContext, OfflineOnlyContext } from "@/shared/lib/offline/offline-context.js";
import { ClosetSplash } from "@/shared/ui/closet-splash.js";

export function AppProviders(props: AppProvidersProps) {
  const { children } = props;
  const { offline, offlineAccount, ready, publishableKey, clerkEnabled, demo } = useAppProviders();

  if (!ready) {
    return <ClosetSplash />;
  }

  const withI18n = (
    <I18nextProvider i18n={i18n}>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation}>
          <AccountState>{children}</AccountState>
        </LazyMotion>
      </MotionConfig>
    </I18nextProvider>
  );

  if (!clerkEnabled || !publishableKey) {
    return (
      <OfflineAccountContext.Provider value={demo.id}>
        <AuthTokenContext.Provider value={demo.getToken}>{withI18n}</AuthTokenContext.Provider>
      </OfflineAccountContext.Provider>
    );
  }

  if (offline && offlineAccount) {
    return (
      <OfflineOnlyContext.Provider value={true}>
        <OfflineAccountContext.Provider value={offlineAccount}>
          {withI18n}
        </OfflineAccountContext.Provider>
      </OfflineOnlyContext.Provider>
    );
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      afterSignOutUrl="/"
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl={POST_AUTH_REDIRECT}
      signUpFallbackRedirectUrl="/onboarding"
    >
      <ClerkTokenBridge>{withI18n}</ClerkTokenBridge>
    </ClerkProvider>
  );
}

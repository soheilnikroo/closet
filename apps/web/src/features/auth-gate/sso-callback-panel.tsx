import { Navigate } from "react-router";

import { AuthConfigBlocked } from "@/features/auth-gate/auth-config-blocked.js";
import { AuthLoading } from "@/features/auth-gate/auth-loading.js";
import { AuthRecoveryCard } from "@/features/auth-gate/auth-recovery-card.js";
import { SIGN_IN_PATH } from "@/features/auth-gate/sso-callback-panel.constants.js";
import type { SsoCallbackPanelProps } from "@/features/auth-gate/sso-callback-panel.types.js";
import { useSsoCallbackPanel } from "@/features/auth-gate/use-sso-callback-panel.js";

export function SsoCallbackPanel(props: SsoCallbackPanelProps) {
  const { fallbackRedirectUrl } = props;
  const { t, navigate, isLoaded, isSignedIn, failed, configBlocked } = useSsoCallbackPanel(props);

  if (!isLoaded) {
    return <AuthLoading />;
  }

  if (isSignedIn) {
    return <Navigate to={fallbackRedirectUrl} replace />;
  }

  if (configBlocked) {
    return <AuthConfigBlocked />;
  }

  if (failed) {
    return (
      <AuthRecoveryCard
        title={t("auth.ssoFailedTitle")}
        body={t("auth.ssoFailedBody")}
        primaryLabel={t("auth.trySignInAgain")}
        secondaryLabel={t("auth.backHome")}
        onPrimary={() => {
          void navigate(SIGN_IN_PATH, { replace: true });
        }}
        onSecondary={() => {
          void navigate("/", { replace: true });
        }}
      />
    );
  }

  return <AuthLoading />;
}

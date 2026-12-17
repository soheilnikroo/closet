import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ClerkExit } from "@/pages/settings-page/clerk-exit.js";
import { isClerkEnabled } from "@/shared/config";
import { guestId, leaveDemoProfile } from "@/shared/lib/demo-session.js";
import { useOfflineAccount, useOfflineOnly } from "@/shared/lib/offline/offline-context.js";
import { Button } from "@/shared/ui";

export function ProfileExit() {
  const account = useOfflineAccount();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const offline = useOfflineOnly();
  if (offline) {
    return null;
  }
  if (isClerkEnabled()) {
    return <ClerkExit />;
  }
  if (account && account !== guestId) {
    return (
      <Button variant="text" onClick={leaveDemoProfile}>
        {t("welcomeAuth.leave")}
      </Button>
    );
  }
  return (
    <Button variant="text" onClick={() => void navigate("/sign-in")}>
      {t("welcomeAuth.switch")}
    </Button>
  );
}

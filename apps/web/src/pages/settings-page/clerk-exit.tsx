import { useTranslation } from "react-i18next";

import { useClerkExit } from "@/pages/settings-page/use-clerk-exit.js";
import { Button } from "@/shared/ui";

export function ClerkExit() {
  const { t } = useTranslation();
  const { error, busy, signOut } = useClerkExit();
  return (
    <>
      <Button disabled={busy} variant="text" onClick={signOut}>
        {t("welcomeAuth.leave")}
      </Button>
      {error && <p role="alert">{t("common.error")}</p>}
    </>
  );
}

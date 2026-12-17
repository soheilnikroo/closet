import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui";

import { useClerkExit } from "./use-clerk-exit.js";

export function ClerkExit() {
  const { t } = useTranslation();
  const { error, busy, signOut } = useClerkExit();
  return (
    <>
      <Button disabled={busy} variant="text" onClick={signOut}>
        {t("welcomeAuth.leave")}
      </Button>
      {error ? <p role="alert">{t("common.error")}</p> : null}
    </>
  );
}

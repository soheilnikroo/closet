import { useTranslation } from "react-i18next";

import { useAppNavigate } from "@/shared/hooks";
import { useOfflineOnly } from "@/shared/lib/offline/offline-context.js";
import { Button } from "@/shared/ui";

export function OpenCloset() {
  const { t } = useTranslation();
  const navigate = useAppNavigate();
  const offline = useOfflineOnly();
  return (
    <Button fullWidth size="lg" onClick={() => navigate(offline ? "/today" : "/onboarding")}>
      {t("home.ctaOpenApp")}
    </Button>
  );
}

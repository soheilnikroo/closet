import { useTranslation } from "react-i18next";

import { DemoButton } from "@/features/demo-button.js";
import type { HomeGuestActionsProps } from "@/pages/home-page/ui/home-guest-actions.types.js";
import { useAppNavigate } from "@/shared/hooks";
import { Button } from "@/shared/ui";

export function HomeGuestActions({ demo }: HomeGuestActionsProps) {
  const { t } = useTranslation();
  const navigate = useAppNavigate();
  return (
    <>
      <Button fullWidth size="lg" onClick={() => navigate("/sign-up")}>
        {t("home.ctaStart")}
      </Button>
      <div className="entry-secondary">
        <Button variant="text" onClick={() => navigate("/sign-in")}>
          {t("home.ctaSignIn")}
        </Button>
        {demo ? <DemoButton /> : null}
      </div>
    </>
  );
}

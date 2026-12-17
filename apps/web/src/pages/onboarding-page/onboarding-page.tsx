import * as motion from "motion/react-m";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";

import { LocaleSwitcher, OnboardingFlow } from "@/features";
import { useAppNavigate } from "@/shared/hooks";
import { fadeUp } from "@/shared/lib";
import { ClosetBrand } from "@/shared/ui/closet-brand.js";

export function OnboardingPage() {
  const { t } = useTranslation();
  const navigate = useAppNavigate();

  return (
    <div className="setup-page">
      <header className="entry-header">
        <NavLink to="/">
          <ClosetBrand label={t("brand")} />
        </NavLink>
        <LocaleSwitcher />
      </header>
      <motion.main className="setup-main" {...fadeUp}>
        <OnboardingFlow onComplete={() => navigate("/today", { replace: true })} />
      </motion.main>
    </div>
  );
}

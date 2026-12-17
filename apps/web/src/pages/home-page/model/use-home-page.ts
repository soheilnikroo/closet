import { useTranslation } from "react-i18next";

import { isClerkEnabled } from "@/shared/config";

export function useHomePage() {
  const { t } = useTranslation();
  const clerkEnabled = isClerkEnabled();

  return {
    t,
    clerkEnabled,
  };
}

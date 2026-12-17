import { useTranslation } from "react-i18next";

import type { PriceProps } from "@/pages/discover-page/ui/price.types.js";

export function Price({ rial }: PriceProps) {
  const { t, i18n } = useTranslation();
  return <bdi>{t("shopping.price", { amount: (rial / 10).toLocaleString(i18n.language) })}</bdi>;
}

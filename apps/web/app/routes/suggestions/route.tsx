import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

import { GuidedStylist } from "@/features/guided-stylist/guided-stylist.js";
import { AppShell } from "@/widgets/app-shell";
export default function SuggestionsRoute() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  return (
    <AppShell title={t("guided.title")}>
      <GuidedStylist inspiration={params.get("inspiration") ?? ""} />
    </AppShell>
  );
}

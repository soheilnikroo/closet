import { useTranslation } from "react-i18next";

import { usePerformanceDiagnostics } from "@/features/performance-diagnostics/use-performance-diagnostics.js";

export function PerformanceDiagnostics() {
  const { t, i18n } = useTranslation();
  const state = usePerformanceDiagnostics();
  if (!state) {
    return null;
  }
  const { metrics } = state;
  function measurement(name: string) {
    const metric = metrics[name];
    if (!metric) {
      return t("diagnostics.waiting");
    }
    const digits = name === "CLS" ? 3 : 0;
    const value = metric.value.toLocaleString(i18n.language, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    const display = name === "CLS" ? value : t("diagnostics.time", { value });
    const rating = metric.rating === "needs-improvement" ? "improve" : metric.rating;
    return display + " · " + t("diagnostics." + rating);
  }

  return (
    <aside
      aria-label={t("diagnostics.label")}
      className="fixed top-16 left-2 z-[100] max-w-60 rounded-xl border bg-white p-3 text-xs text-black shadow-lg"
    >
      <p>{t("diagnostics.title")}</p>
      <dl>
        {["LCP", "INP", "CLS", "FCP", "TTFB"].map((name) => (
          <div key={name} className="flex gap-2">
            <dt>{name}</dt>
            <dd>{measurement(name)}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

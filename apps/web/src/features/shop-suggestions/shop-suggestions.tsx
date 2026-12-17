import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ShopResults } from "@/features/shop-suggestions/shop-results.js";
import type { ShopSuggestionsProps } from "@/features/shop-suggestions/shop-suggestions.types.js";
import { categories } from "@/features/shop-suggestions/shop-suggestions.utils.js";
import { Button } from "@/shared/ui";

export function ShopSuggestions({
  initialCategory = "basics",
  compact = false,
  query = "",
}: ShopSuggestionsProps) {
  const { t } = useTranslation();
  const [category, setCategory] = useState(initialCategory);
  return (
    <section className="space-y-4" aria-label={t("shopping.title")}>
      {!compact && (
        <div>
          <h2 className="text-xl font-semibold">{t("shopping.title")}</h2>
          <p className="mt-2 text-sm text-on-surface-variant">{t("shopping.hint")}</p>
        </div>
      )}
      <div className="flex flex-wrap gap-2" aria-label={t("shopping.categories")}>
        {categories.map((value) => (
          <Button
            key={value}
            size="sm"
            variant={category === value ? "filled" : "tonal"}
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
          >
            {t(`shopping.${value}`)}
          </Button>
        ))}
      </div>
      <ShopResults query={query} key={category} category={category} />
    </section>
  );
}

export { ShopResults } from "@/features/shop-suggestions/shop-results.js";

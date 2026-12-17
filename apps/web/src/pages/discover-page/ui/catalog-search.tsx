import { useTranslation } from "react-i18next";

import type { CatalogSearchProps } from "@/pages/discover-page/ui/catalog-search.types.js";
export function CatalogSearch({ query, setQuery }: CatalogSearchProps) {
  const { t } = useTranslation();
  return (
    <div className="closet-search">
      <label>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5" />
        </svg>
        <input
          type="search"
          value={query}
          aria-label={t("studio.find")}
          placeholder={t("studio.find")}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
    </div>
  );
}

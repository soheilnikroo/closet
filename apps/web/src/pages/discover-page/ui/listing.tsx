import { useTranslation } from "react-i18next";

import { ShopResults } from "@/features/shop-suggestions/shop-suggestions.js";
import type { ListingProps } from "@/pages/discover-page/ui/listing.types.js";
import { useListing } from "@/pages/discover-page/ui/use-listing.js";

export function Listing({ product }: ListingProps) {
  const { t } = useTranslation();
  const { offer, category, open, toggle } = useListing({ product });
  if (offer) {
    return (
      <dl className="listing-info">
        <div>
          <dt>{t("shopping.brand")}</dt>
          <dd>{offer.brand}</dd>
        </div>
        <div>
          <dt>{t("shopping.seller")}</dt>
          <dd>{offer.seller}</dd>
        </div>
        <div>
          <dt>{t("studio.available")}</dt>
          <dd dir="ltr">{offer.sizes}</dd>
        </div>
      </dl>
    );
  }
  if (!category) {
    return null;
  }
  return (
    <div className="my-3">
      <button type="button" className="similar-shop" aria-expanded={open} onClick={toggle}>
        {t("studio.suggest")}
      </button>
      {open && (
        <>
          <p className="mb-2 text-sm">{t("studio.related")}</p>
          <ShopResults category={category} />
        </>
      )}
    </div>
  );
}

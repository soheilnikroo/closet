import type { ShopResultsProps } from "@/features/shop-suggestions/shop-results.types.js";
import { useShopResults } from "@/features/shop-suggestions/use-shop-results.js";
import { Button } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/page-skeleton.js";

export function ShopResults(props: ShopResultsProps) {
  const { t, i18n, data, failed, retry, matches, stale } = useShopResults(props);

  if (!data && !failed) {
    return <PageSkeleton variant="shop" label={t("experience.loading")} />;
  }

  return (
    <div className="space-y-4">
      {data?.checkedAt && (
        <p className="text-xs leading-5 text-on-surface-variant">
          {t(stale ? "shopping.cached" : "shopping.checked", {
            date: new Date(data.checkedAt).toLocaleString(i18n.language),
          })}{" "}
        </p>
      )}
      {!data?.offers.length && (
        <div className="space-y-3 py-5">
          <p role="status">{t("shopping.unavailable")}</p>
          <Button variant="tonal" onClick={retry}>
            {t("experience.retry")}
          </Button>
          <a
            href="https://www.digikala.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center px-3 text-primary"
          >
            {t("shopping.visit")} ↗
          </a>
        </div>
      )}
      {data && data.offers.length > 0 && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6">
          {!matches.length && (
            <p className="col-span-2" role="status">
              {t("studio.empty")}
            </p>
          )}
          {matches.map((offer) => (
            <article key={offer.id} className="min-w-0 space-y-2">
              <a
                href={offer.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shop-product-link block rounded-[22px]"
                aria-label={`${offer.title} — ${t("shopping.visit")}`}
              >
                <img
                  src={offer.imageUrl}
                  alt=""
                  width={300}
                  height={300}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="aspect-square w-full rounded-[22px] bg-white object-contain p-3"
                />
                <span className="mt-3 block text-xs text-on-surface-variant">
                  {t("shopping.merchant")}
                </span>
                <h3 dir="auto" className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 font-medium">
                  {offer.title}
                </h3>
                <span className="mt-2 block font-semibold">
                  {t("shopping.price", {
                    amount: (offer.priceRial / 10).toLocaleString(i18n.language),
                  })}
                </span>
                <span className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-primary">
                  {t("shopping.buy")} ↗
                </span>
              </a>
              <details className="product-details">
                <summary>{t("refine.more")}</summary>
                <p className="py-2 text-xs leading-5 text-on-surface-variant">
                  {t("shopping.priceNote")}
                </p>
                <dl className="space-y-2 py-2 text-xs leading-5">
                  <div>
                    <dt>{t("shopping.seller")}</dt>
                    <dd dir="auto">{offer.seller}</dd>
                  </div>
                  {offer.brand && (
                    <div>
                      <dt>{t("shopping.brand")}</dt>
                      <dd dir="auto">{offer.brand}</dd>
                    </div>
                  )}
                  {offer.variant && (
                    <div>
                      <dt>{t("shopping.variant")}</dt>
                      <dd dir="auto">{offer.variant}</dd>
                    </div>
                  )}
                </dl>
              </details>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

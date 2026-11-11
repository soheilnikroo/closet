import {
  shopOffersResponseSchema,
  type ShopCategory,
  type ShopOffersResponse,
} from "@closet/shared";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useApiClient } from "@/shared/hooks";
import { Button } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/skeleton.js";

const categories: ShopCategory[] = ["basics", "shirt", "jacket", "trousers", "loafers"];
export function ShopSuggestions({
  initialCategory = "basics",
  compact = false,
}: {
  initialCategory?: ShopCategory;
  compact?: boolean;
}) {
  const { t } = useTranslation();
  const [category, setCategory] = useState(initialCategory);
  return (
    <section className="space-y-4" aria-label={t("shopping.title")}>
      {!compact ? (
        <div>
          <h2 className="text-xl font-semibold">{t("shopping.title")}</h2>
          <p className="mt-2 text-sm text-on-surface-variant">{t("shopping.hint")}</p>
        </div>
      ) : null}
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
      <ShopResults key={category} category={category} />
    </section>
  );
}
function ShopResults({ category }: { category: ShopCategory }) {
  const api = useApiClient();
  const { t, i18n } = useTranslation();
  const [data, setData] = useState<ShopOffersResponse | null>(
    () =>
      api.cached(`/v1/discover/offers?category=${category}`, (payload) =>
        shopOffersResponseSchema.parse(payload),
      ) ?? null,
  );
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    setFailed(false);
    void (revision ? api.fresh() : api)
      .getShopOffers(category)
      .then((result) => {
        if (active) {
          setData(result);
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true);
        }
      });
    return () => {
      active = false;
    };
  }, [api, category, revision]);
  if (!data && !failed) {
    return <PageSkeleton variant="shop" label={t("experience.loading")} />;
  }
  const stale =
    failed ||
    data?.stale ||
    (data?.checkedAt ? now - Date.parse(data.checkedAt) > 15 * 60_000 : true);
  return (
    <div className="space-y-4">
      {data?.checkedAt ? (
        <p className="text-xs leading-5 text-on-surface-variant">
          {t(stale ? "shopping.cached" : "shopping.checked", {
            date: new Date(data.checkedAt).toLocaleString(i18n.language),
          })}{" "}
        </p>
      ) : null}
      {!data?.offers.length ? (
        <div className="space-y-3 py-5">
          <p role="status">{t("shopping.unavailable")}</p>
          <Button variant="tonal" onClick={() => setRevision(revision + 1)}>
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
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6">
          {data.offers.map((offer) => (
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
                  {offer.brand ? (
                    <div>
                      <dt>{t("shopping.brand")}</dt>
                      <dd dir="auto">{offer.brand}</dd>
                    </div>
                  ) : null}
                  {offer.variant ? (
                    <div>
                      <dt>{t("shopping.variant")}</dt>
                      <dd dir="auto">{offer.variant}</dd>
                    </div>
                  ) : null}
                </dl>
              </details>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

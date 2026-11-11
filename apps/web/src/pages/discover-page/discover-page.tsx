import { shopCategorySchema } from "@closet/shared";
import { motion } from "motion/react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useNavigate } from "react-router";

import { ShopSuggestions } from "@/features/shop-suggestions/shop-suggestions.js";
import { useDiscoverPage } from "@/pages/discover-page/model/use-discover-page.js";
import { GapList } from "@/pages/discover-page/ui/gap-list.js";
import { InspirationLooks } from "@/pages/discover-page/ui/inspiration-looks.js";
import { ProductIdeas } from "@/pages/discover-page/ui/product-ideas.js";
import { fadeUp, Match } from "@/shared/lib";
import { Button, Card, EmptyState } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/skeleton.js";
import { AppShell } from "@/widgets/app-shell";

export function DiscoverPage() {
  const page = useDiscoverPage();
  const [params] = useSearchParams();
  const [shop, setShop] = useState(params.get("view") === "shop");
  const category = shopCategorySchema.safeParse(page.gaps[0]?.categorySlug);
  const navigate = useNavigate();

  return (
    <AppShell onRefresh={page.busy ? undefined : page.reload} title={page.t("discover.title")}>
      <motion.div className="space-y-4" {...fadeUp}>
        <section className="page-intro">
          <p className="eyebrow">{page.t("refine.discoverEyebrow")}</p>
          <h2>{page.t(shop ? "shopping.title" : "refine.discoverTitle")}</h2>
          <p className="intro-description">
            {page.t(shop ? "shopping.hint" : "refine.discoverHint")}
          </p>
        </section>

        <Card className="text-sm text-error empty:hidden">{page.error}</Card>

        <div className="flex gap-2">
          <Button
            variant={shop ? "tonal" : "filled"}
            aria-pressed={!shop}
            onClick={() => setShop(false)}
          >
            {page.t("shopping.looks")}
          </Button>
          <Button
            variant={shop ? "filled" : "tonal"}
            aria-pressed={shop}
            onClick={() => setShop(true)}
          >
            {page.t("shopping.shop")}
          </Button>
        </div>
        {shop ? (
          <ShopSuggestions compact initialCategory={category.success ? category.data : "basics"} />
        ) : (
          <>
            <InspirationLooks products={page.products} />
            <Match
              value={page.viewMode}
              cases={{
                empty:
                  page.products.length > 0 ? null : (
                    <EmptyState
                      variant="balanced"
                      title={page.t("discover.noGapsTitle")}
                      description={page.t("discover.noGapsBody")}
                    />
                  ),
                gaps: (
                  <details>
                    <summary className="min-h-12 cursor-pointer content-center text-sm">
                      {page.t("inspiration.gaps")}
                    </summary>
                    <GapList
                      gaps={page.gaps}
                      language={page.i18n.language}
                      gapLabel={page.t("discover.gapLabel")}
                      addLabel={page.t("discover.addGap")}
                      onAdd={(gap) => {
                        const slug = gap.categorySlug === "basics" ? "new" : gap.categorySlug;
                        void navigate(`/closet?add=${slug}`);
                      }}
                    />
                  </details>
                ),
                loading: <PageSkeleton variant="discover" label={page.t("experience.loading")} />,
              }}
            />
            {page.products.length ? (
              <details>
                <summary className="min-h-12 cursor-pointer content-center text-sm">
                  {page.t("inspiration.individual")}
                </summary>
                <ProductIdeas products={page.products} />
              </details>
            ) : null}
          </>
        )}
      </motion.div>
    </AppShell>
  );
}

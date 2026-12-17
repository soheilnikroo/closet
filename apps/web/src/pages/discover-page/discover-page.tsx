import * as motion from "motion/react-m";

import { ShopSuggestions } from "@/features/shop-suggestions/shop-suggestions.js";
import { CatalogSearch } from "@/pages/discover-page/ui/catalog-search.js";
import { GapList } from "@/pages/discover-page/ui/gap-list.js";
import { InspirationLooks } from "@/pages/discover-page/ui/inspiration-looks.js";
import { ProductIdeas } from "@/pages/discover-page/ui/product-ideas.js";
import { useDiscoverPage } from "@/pages/discover-page/use-discover-page.js";
import { fadeUp, Match } from "@/shared/lib";
import { Button, Card, EmptyState } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/page-skeleton.js";
import { AppShell } from "@/widgets/app-shell";

export function DiscoverPage() {
  const { page, query, setQuery, shop, setShop, live, category, navigate } = useDiscoverPage();

  const searchable = page.products.length > 0 || (shop && live);
  return (
    <AppShell onRefresh={page.busy ? undefined : page.reload} title={page.t("discover.title")}>
      <motion.div className="space-y-4" {...fadeUp}>
        <Card className="text-sm text-error empty:hidden">{page.error}</Card>

        <div className="discover-switch">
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
            {page.t(live ? "shopping.shop" : "challenge.pieces")}
          </Button>
        </div>
        {searchable && <CatalogSearch query={query} setQuery={setQuery} />}
        {shop && live && (
          <ShopSuggestions
            query={query}
            compact
            initialCategory={category.success ? category.data : "basics"}
          />
        )}
        {shop && !live && <ProductIdeas products={page.products} query={query} />}
        {!shop && (
          <>
            <InspirationLooks products={page.products} query={query} />
            <Match
              value={page.viewMode}
              cases={{
                empty: page.products.length === 0 && (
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
            {live && page.products.length > 0 && (
              <details>
                <summary className="min-h-12 cursor-pointer content-center text-sm">
                  {page.t("inspiration.individual")}
                </summary>
                <ProductIdeas products={page.products} query={query} />
              </details>
            )}
          </>
        )}
      </motion.div>
    </AppShell>
  );
}

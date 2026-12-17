import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";

import { useClosetPage } from "@/pages/closet-page/model/use-closet-page.js";
import { ClosetAddSheet } from "@/pages/closet-page/ui/closet-add-sheet.js";
import { ClosetGrid } from "@/pages/closet-page/ui/closet-grid.js";
import { ClosetItemSheet } from "@/pages/closet-page/ui/closet-item-sheet.js";
import { ClosetReviewSheet } from "@/pages/closet-page/ui/closet-review-sheet.js";
import { SlotFilters } from "@/pages/closet-page/ui/slot-filters.js";
import { fadeUp, Match } from "@/shared/lib";
import { Button, Card, EmptyState } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/page-skeleton.js";
import { AppShell } from "@/widgets/app-shell";

export function ClosetPage() {
  const page = useClosetPage();

  return (
    <AppShell
      onRefresh={page.busy ? undefined : page.reload}
      title={page.t("closet.title")}
      action={
        page.viewMode !== "empty" ? (
          <Button size="sm" onClick={page.addSheet.onOpen}>
            <span aria-hidden="true">＋</span>
            {page.t("closet.add")}
          </Button>
        ) : null
      }
    >
      <motion.div className="space-y-4" {...fadeUp}>
        {page.viewMode !== "empty" && page.viewMode !== "loading" ? (
          <div className="closet-search">
            <label>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m16 16 5 5" />
              </svg>
              <input
                type="search"
                aria-label={page.t("experience.searchCloset")}
                placeholder={page.t("experience.searchCloset")}
                value={page.query}
                onChange={(event) => page.setQuery(event.target.value)}
              />
            </label>
            <SlotFilters items={page.items} filters={page.filters} onApply={page.setFilters} />
          </div>
        ) : null}
        <Card className="text-sm text-error empty:hidden">
          {!page.selected && !page.review && !page.addSheet.open ? page.error : null}
        </Card>

        <Match
          value={page.viewMode}
          cases={{
            loading: <PageSkeleton variant="grid" label={page.t("experience.loading")} />,
            empty: (
              <EmptyState
                variant="closetEmpty"
                title={page.t("closet.emptyTitle")}
                description={page.t("closet.emptyBody")}
                action={
                  <Button fullWidth onClick={page.addSheet.onOpen}>
                    {page.t("closet.add")}
                  </Button>
                }
              />
            ),
            filteredEmpty: (
              <Card>
                <p className="text-sm text-on-surface-variant">{page.t("closet.filteredEmpty")}</p>
                <Button
                  variant="text"
                  onClick={() => {
                    page.setQuery("");
                    page.setFilters({});
                  }}
                >
                  {page.t("experience.clearFilters")}
                </Button>
              </Card>
            ),
            grid: (
              <ClosetGrid
                items={page.filtered}
                slotLabel={(item) => {
                  const category = page.categories.find((cat) => cat.id === item.categoryId);
                  return category
                    ? page.i18n.language.startsWith("fa")
                      ? category.nameFa
                      : category.name
                    : page.t(`closet.slots.${item.slot}`);
                }}
                onOpen={page.openItem}
              />
            ),
          }}
        />
      </motion.div>

      <AnimatePresence>
        {page.addSheet.open ? (
          <ClosetAddSheet
            open
            busy={page.busy}
            error={page.error}
            categories={page.categories}
            presetCategory={page.presetCategory}
            openManual={page.openManual}
            onClose={() => {
              page.clearPreset();
              page.addSheet.onClose();
            }}
            onUpload={page.onUpload}
            onSample={page.seedSamples}
            onCreate={page.createManual}
          />
        ) : null}
      </AnimatePresence>

      <ClosetReviewSheet
        open={page.review !== null}
        title={page.t("closet.reviewTitle")}
        hint={page.t("closet.reviewHint")}
        confirmLabel={page.t("closet.confirm")}
        busy={page.busy}
        categories={page.categories}
        onCorrect={page.correctReviewGarment}
        photo={page.review?.photo}
        garments={page.review?.garments ?? []}
        error={page.error}
        onClose={page.closeReview}
        onToggle={page.toggleReviewGarment}
        onConfirm={page.confirmReview}
      />

      <AnimatePresence>
        {page.selected ? (
          <ClosetItemSheet
            key={page.selected.id}
            error={page.error}
            item={page.selected}
            categories={page.categories}
            busy={page.busy}
            onClose={page.closeItem}
            onSave={page.saveSelected}
            onDelete={page.removeSelected}
          />
        ) : null}
      </AnimatePresence>
      {page.notice ? (
        <div role="status" className="closet-notice">
          <svg
            viewBox="0 0 24 24"
            width="21"
            height="21"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 4 4 10-10" />
          </svg>
          {page.notice}
        </div>
      ) : null}
    </AppShell>
  );
}

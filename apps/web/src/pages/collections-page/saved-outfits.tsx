import { useTranslation } from "react-i18next";
import { Link } from "react-router";

/* oxlint-disable jsx-a11y/anchor-is-valid -- React Router Link renders an anchor from its to prop. */
import { InteractiveOutfitCard } from "@/features/outfit-card/interactive-outfit-card.js";
import { PageSkeleton } from "@/shared/ui/page-skeleton.js";

import type { SavedOutfitsProps } from "./saved-outfits.types.js";
export function SavedOutfits({ outfits, error }: SavedOutfitsProps) {
  const { t } = useTranslation();
  return (
    <>
      {outfits === null && !error ? (
        <PageSkeleton variant="outfit" label={t("experience.loading")} />
      ) : null}
      {outfits?.length === 0 ? (
        <div className="rounded-2xl bg-surface-container-low p-6">
          <p>{t("collections.empty")}</p>
          <Link className="mt-4 inline-flex min-h-12 items-center text-primary" to="/today">
            {t("collections.findOutfit")}
          </Link>
        </div>
      ) : null}
      <div className="saved-grid">
        {outfits?.map((rec) => (
          <div key={rec.id} className="min-w-0">
            {rec.outfit.name && rec.explanation === rec.outfit.name ? (
              <h3 className="manual-title" dir="auto">
                {rec.outfit.name}
              </h3>
            ) : null}
            <InteractiveOutfitCard recommendation={rec} swipeable={false} />
          </div>
        ))}
      </div>
    </>
  );
}

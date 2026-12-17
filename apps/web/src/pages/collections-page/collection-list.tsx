/* oxlint-disable jsx-a11y/anchor-is-valid -- React Router Link renders an anchor from its to prop. */
import { ViewTransition } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { CollectionCover } from "@/pages/collections-page/collection-cover.js";
import type { CollectionListProps } from "@/pages/collections-page/collection-list.types.js";
import { PageSkeleton } from "@/shared/ui/page-skeleton.js";
export function CollectionList({ collections, error }: CollectionListProps) {
  const { t } = useTranslation();
  return (
    <>
      {collections === null && !error && (
        <PageSkeleton variant="collections" label={t("experience.loading")} />
      )}
      {collections?.length === 0 && (
        <div className="py-12 text-center">
          <p className="mb-5 text-on-surface-variant">{t("collections.first")}</p>
          <Link
            className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 text-on-primary"
            to="/today"
          >
            {t("collections.findOutfit")}
          </Link>
        </div>
      )}
      <div className="space-y-4">
        {collections?.map((collection) => (
          <ViewTransition key={collection.id} name={`collection-${collection.id}`}>
            <Link
              to={`/collections/${collection.id}`}
              className="md-state-layer collection-row flex items-center gap-5 rounded-[24px] bg-surface-container-lowest p-3"
            >
              <CollectionCover collection={collection} />
              <span>
                <span className="block font-display text-lg font-semibold break-words">
                  {collection.name}
                </span>
                <span className="md-body-medium mt-1 block">
                  {t("collections.count", { count: collection.count })}
                </span>
              </span>
            </Link>
          </ViewTransition>
        ))}
      </div>
    </>
  );
}

/* oxlint-disable jsx-a11y/anchor-is-valid -- React Router Link renders an anchor from its to prop. */
import { ViewTransition } from "react";
import { Link } from "react-router";

import { CollectionForm } from "@/features/collection-picker/collection-form.js";
import { CollectionList } from "@/pages/collections-page/collection-list.js";
import { OutfitBuilder } from "@/pages/collections-page/outfit-builder.js";
import { SavedOutfits } from "@/pages/collections-page/saved-outfits.js";
import { useCollectionsPage } from "@/pages/collections-page/use-collections-page.js";
import { BottomSheet, Button } from "@/shared/ui";
import { AppShell } from "@/widgets/app-shell";

export function CollectionsPage() {
  const {
    collectionId,
    navigate,
    building,
    setBuilding,
    t,
    collections,
    outfits,
    editing,
    setEditing,
    busy,
    error,
    revision,
    setRevision,
    reload,
    save,
    current,
  } = useCollectionsPage();

  return (
    <AppShell
      onRefresh={busy || editing ? undefined : reload}
      title={t("collections.nav")}
      action={
        <Button
          variant="tonal"
          size="sm"
          onClick={() => setEditing(true)}
          disabled={Boolean(collectionId && !current)}
        >
          {t(collectionId ? "collections.edit" : "collections.new")}
        </Button>
      }
    >
      {building && (
        <OutfitBuilder
          collections={current ? [current] : (collections ?? [])}
          target={current?.id}
          onClose={() => setBuilding(false)}
          onSaved={(id) => {
            setBuilding(false);
            if (collectionId === id) {
              setRevision((value) => value + 1);
            } else {
              void navigate("/collections/" + id);
            }
          }}
        />
      )}
      <div className="space-y-4">
        {collectionId && (
          <Link
            to="/collections"
            className="inline-flex min-h-11 items-center gap-2 text-sm text-primary"
          >
            <span aria-hidden="true" className="rtl:rotate-180">
              ←
            </span>
            {t("collections.back")}
          </Link>
        )}
        {error && (
          <div role="alert" className="rounded-xl bg-error-container p-4 text-on-error-container">
            {error}
            <Button variant="text" onClick={() => setRevision(revision + 1)}>
              {t("collections.retry")}
            </Button>
          </div>
        )}
        {current && (
          <ViewTransition name={`collection-${current.id}`}>
            <section>
              <h2 className="text-2xl font-semibold break-words">{current.name}</h2>
              {current.description && (
                <p className="mt-1 text-sm text-on-surface-variant">{current.description}</p>
              )}
              {(current.occasion || current.season !== "any") && (
                <p className="mt-1 text-sm">
                  {[
                    current.occasion,
                    current.season !== "any" ? t("collections.seasons." + current.season) : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </section>
          </ViewTransition>
        )}
        <Button
          fullWidth
          onClick={() => setBuilding(true)}
          disabled={collectionId ? !current : !collections}
        >
          <span aria-hidden="true">＋</span>
          {t("studio.build")}
        </Button>
        {collectionId && <SavedOutfits outfits={outfits} error={error} />}
        {!collectionId && <CollectionList collections={collections} error={error} />}
      </div>
      {editing && (
        <BottomSheet
          open
          title={t(collectionId ? "collections.edit" : "collections.new")}
          onClose={() => {
            if (!busy) {
              setEditing(false);
            }
          }}
        >
          <div className="space-y-4">
            <p role="alert" className="text-error empty:hidden">
              {error}
            </p>
            <CollectionForm
              initial={current ?? undefined}
              busy={busy}
              submitLabel={t(collectionId ? "closet.save" : "collections.new")}
              onSubmit={(input) => {
                void save(input);
              }}
            />
          </div>
        </BottomSheet>
      )}
    </AppShell>
  );
}

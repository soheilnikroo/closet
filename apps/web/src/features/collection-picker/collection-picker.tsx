import { CollectionForm } from "@/features/collection-picker/collection-form.js";
import type { CollectionPickerProps } from "@/features/collection-picker/collection-picker.types.js";
import { useCollectionPicker } from "@/features/collection-picker/use-collection-picker.js";
import { BottomSheet, Button, TextField } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/page-skeleton.js";

export function CollectionPicker(props: CollectionPickerProps) {
  const { onClose } = props;
  const {
    t,
    collections,
    creating,
    setCreating,
    query,
    setQuery,
    busy,
    error,
    revision,
    setRevision,
    save,
  } = useCollectionPicker(props);

  return (
    <BottomSheet
      open
      title={t(creating ? "collections.new" : "collections.choose")}
      onClose={() => {
        if (!busy) {
          onClose();
        }
      }}
    >
      <div className="space-y-4">
        {error && (
          <div role="alert" className="rounded-md bg-error-container p-3 text-on-error-container">
            {error}
            {!collections && (
              <Button variant="text" onClick={() => setRevision(revision + 1)}>
                {t("collections.retry")}
              </Button>
            )}
          </div>
        )}
        {creating && (
          <>
            <Button variant="text" disabled={busy} onClick={() => setCreating(false)}>
              {t("closet.back")}
            </Button>
            <CollectionForm
              busy={busy}
              submitLabel={t("collections.createSave")}
              onSubmit={(input) => {
                void save(undefined, input);
              }}
            />
          </>
        )}
        {!creating && (
          <>
            <Button fullWidth variant="tonal" disabled={busy} onClick={() => setCreating(true)}>
              + {t("collections.new")}
            </Button>
            {collections === null && !error && (
              <PageSkeleton variant="list" label={t("experience.loading")} />
            )}
            {(collections?.length ?? 0) > 5 && (
              <TextField
                label={t("collections.search")}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            )}
            <div className="space-y-2">
              {collections
                ?.filter((collection) =>
                  collection.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
                )
                .map((collection) => (
                  <button
                    key={collection.id}
                    type="button"
                    disabled={busy}
                    className="md-state-layer flex min-h-20 w-full items-center gap-4 rounded-xl border border-outline-variant/60 bg-surface p-4 text-start disabled:opacity-50"
                    onClick={() => {
                      void save(collection);
                    }}
                  >
                    <span
                      aria-hidden
                      className={`collection-${collection.color} flex size-12 shrink-0 items-center justify-center rounded-lg text-xl`}
                    >
                      {collection.name.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="md-title-medium block truncate">{collection.name}</span>
                      <span className="md-body-medium text-on-surface-variant">
                        {t("collections.count", { count: collection.count })}
                      </span>
                    </span>
                    <span aria-hidden>＋</span>
                  </button>
                ))}
            </div>
            {busy && <p role="status">{t("experience.loading")}</p>}
          </>
        )}
      </div>
    </BottomSheet>
  );
}

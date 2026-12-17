import type { InspirationLooksProps } from "@/pages/discover-page/ui/inspiration-looks.types.js";
import { LookShop } from "@/pages/discover-page/ui/look-shop.js";
import { useInspirationLooks } from "@/pages/discover-page/ui/use-inspiration-looks.js";
import { BottomSheet, Button } from "@/shared/ui";

export function InspirationLooks(props: InspirationLooksProps) {
  const { query } = props;
  const state = useInspirationLooks(props);
  if (!state) {
    return null;
  }
  const {
    t,
    i18n,
    navigate,
    looks,
    saved,
    ready,
    busy,
    error,
    onlySaved,
    setOnlySaved,
    setSelectedId,
    selected,
    toggle,
    name,
    visible,
  } = state;
  const noSavedItems = !query && onlySaved && visible.length === 0;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-on-surface-variant">{t("inspiration.sample")}</p>
        <Button
          size="sm"
          variant="text"
          aria-pressed={onlySaved}
          onClick={() => setOnlySaved(!onlySaved)}
        >
          {t(onlySaved ? "inspiration.all" : "inspiration.saved")}
        </Button>
      </div>
      <p role="alert" className="text-error empty:hidden">
        {error}
      </p>
      {query && !visible.length && <p role="status">{t("studio.empty")}</p>}
      {noSavedItems && <p>{t("experience.noSaved")}</p>}
      <div className="inspiration-grid">
        {visible.map((look) => (
          <article className="inspiration-card relative" key={look.id}>
            <button
              type="button"
              className="inspiration-board"
              onClick={() => setSelectedId(look.id)}
              aria-label={t("inspiration.open", {
                number: (looks.findIndex((entry) => entry.id === look.id) + 1).toLocaleString(
                  i18n.language,
                ),
              })}
            >
              {look.pieces.map((product) => (
                <img
                  key={product.id}
                  src={product.imageUrl}
                  alt={name(product)}
                  loading="lazy"
                  width="160"
                  height="160"
                />
              ))}
            </button>
            <div className="absolute end-2 top-2 rounded-full bg-surface">
              <button
                type="button"
                className="look-save"
                disabled={busy || !ready}
                aria-pressed={saved.includes(look.id)}
                aria-label={t(saved.includes(look.id) ? "inspiration.unsave" : "inspiration.save", {
                  number: (looks.findIndex((entry) => entry.id === look.id) + 1).toLocaleString(
                    i18n.language,
                  ),
                })}
                onClick={() => {
                  toggle(look.id);
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill={saved.includes(look.id) ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path d="M6 3h12v18l-6-4-6 4V3Z" />
                </svg>
              </button>
            </div>
          </article>
        ))}
      </div>
      {selected && (
        <BottomSheet open title={t("inspiration.details")} onClose={() => setSelectedId(null)}>
          <LookShop pieces={selected.pieces} />
          <Button
            fullWidth
            className="mt-6"
            onClick={() => {
              void navigate(
                `/suggestions?inspiration=${encodeURIComponent(`${selected.style}: ${selected.pieces.map((p) => p.name).join(", ")}`)}`,
              );
            }}
          >
            {t("inspiration.tryMine")}
          </Button>
        </BottomSheet>
      )}
    </section>
  );
}

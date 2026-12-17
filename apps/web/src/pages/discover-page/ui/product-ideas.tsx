import { Listing, Price } from "@/pages/discover-page/ui/look-shop.js";
import type { ProductIdeasProps } from "@/pages/discover-page/ui/product-ideas.types.js";
import { useProductIdeas } from "@/pages/discover-page/ui/use-product-ideas.js";
import { Button, BottomSheet } from "@/shared/ui";

export function ProductIdeas(props: ProductIdeasProps) {
  const { products, query } = props;
  const state = useProductIdeas(props);
  if (!state) {
    return null;
  }
  const {
    t,
    i18n,
    navigate,
    selected,
    setSelected,
    saved,
    onlySaved,
    setOnlySaved,
    ready,
    busy,
    error,
    toggle,
    visible,
  } = state;
  const noSavedItems = !query && onlySaved && visible.length === 0;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="sr-only">{t("experience.ideas")}</h2>
        <p className="sr-only">{t("experience.ideasHint")}</p>
      </div>
      <Button variant="tonal" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}>
        {onlySaved ? t("experience.allIdeas") : t("experience.savedIdeas")}
      </Button>
      <p role="alert" className="text-sm text-error empty:hidden">
        {error}
      </p>
      {query && !visible.length && <p role="status">{t("studio.empty")}</p>}
      {noSavedItems && <p className="text-sm">{t("experience.noSaved")}</p>}
      {products.some((product) => product.demoOffer) && (
        <p className="text-sm text-on-surface-variant">{t("studio.example")}</p>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {visible.map((product) => (
          <article className="piece-idea" key={product.id}>
            <button
              type="button"
              className="w-full text-start"
              onClick={() => setSelected(product)}
            >
              <img
                src={product.imageUrl}
                alt=""
                loading="lazy"
                className="aspect-square w-full rounded-[22px] bg-surface-container-low object-contain p-4"
              />
              <span className="block p-2 text-sm font-semibold">
                {i18n.language.startsWith("fa") ? product.nameFa : product.name}
              </span>
              {product.demoOffer && (
                <span className="block px-2 pb-3 text-sm text-primary">
                  <Price rial={product.demoOffer.priceRial} />
                </span>
              )}
            </button>
            <button
              type="button"
              className="look-save"
              disabled={busy || !ready}
              aria-pressed={saved.includes(product.id)}
              aria-label={
                saved.includes(product.id) ? t("experience.saved") : t("experience.saveIdea")
              }
              onClick={() => toggle(product.id)}
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill={saved.includes(product.id) ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path d="M6 3h12v18l-6-4-6 4V3Z" />
              </svg>
            </button>
          </article>
        ))}
      </div>
      {selected && (
        <BottomSheet
          title={i18n.language.startsWith("fa") ? selected.nameFa : selected.name}
          open
          onClose={() => setSelected(null)}
        >
          <img
            alt=""
            className="mx-auto mb-4 max-h-[34dvh] object-contain mix-blend-multiply"
            src={selected.imageUrl}
          />
          {selected.demoOffer && (
            <div className="shop-total">
              <span>{t("studio.example")}</span>
              <Price rial={selected.demoOffer.priceRial} />
            </div>
          )}
          <Listing product={selected} />
          <Button
            fullWidth
            onClick={() => {
              void navigate("/closet?add=" + selected.categorySlug);
            }}
          >
            {t("experience.ownThis")}
          </Button>
        </BottomSheet>
      )}
    </section>
  );
}

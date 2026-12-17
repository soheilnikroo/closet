import { Listing } from "@/pages/discover-page/ui/listing.js";
import type { LookShopProps } from "@/pages/discover-page/ui/look-shop.types.js";
import { Price } from "@/pages/discover-page/ui/price.js";
import { useLookShop } from "@/pages/discover-page/ui/use-look-shop.js";
import { garmentName } from "@/shared/lib/garment-name.js";
import { GarmentArt } from "@/shared/ui/garment-art.js";

export function LookShop(props: LookShopProps) {
  const { pieces } = props;
  const { t, i18n, wardrobe, mine, setMine, demo, total } = useLookShop(props);

  return (
    <div className="look-shop">
      <p className="text-sm text-on-surface-variant">
        {t(demo ? "studio.example" : "inspiration.sampleHint")}
      </p>
      {pieces.map((product) => {
        const match =
          wardrobe.find((item) => item.imageUrl === product.imageUrl) ??
          wardrobe.find((item) => item.categorySlug === product.categorySlug);
        const owned = match && mine.includes(product.id) ? match : null;
        const name = i18n.language.startsWith("fa") ? product.nameFa : product.name;
        return (
          <article key={product.id}>
            <div className="shop-row">
              {owned && (
                <GarmentArt
                  category={owned.categorySlug}
                  slot={owned.slot}
                  color={owned.primaryColor}
                  imageUrl={owned.imageUrl}
                />
              )}
              {!owned && <img src={product.imageUrl} alt="" />}
              <div>
                <strong>{owned ? garmentName(owned, i18n.language) : name}</strong>
                {owned && <small>{t("nav.closet")}</small>}
                {!owned && product.demoOffer && <Price rial={product.demoOffer.priceRial} />}
              </div>
              {match && (
                <button
                  type="button"
                  aria-pressed={!!owned}
                  onClick={() =>
                    setMine(owned ? mine.filter((id) => id !== product.id) : [...mine, product.id])
                  }
                >
                  {t(owned ? "studio.undoMine" : "studio.useMine")}
                </button>
              )}
            </div>
            {!owned && product.demoOffer && (
              <details>
                <summary>{t("studio.shopDetails")}</summary>
                <Listing product={product} />
              </details>
            )}
            {!owned && !product.demoOffer && <Listing product={product} />}
          </article>
        );
      })}
      {demo && (
        <div className="shop-total">
          <span>{t(mine.length ? "studio.remaining" : "studio.total")}</span>
          <Price rial={total} />
        </div>
      )}
    </div>
  );
}
export { Price } from "@/pages/discover-page/ui/price.js";
export { Listing } from "@/pages/discover-page/ui/listing.js";

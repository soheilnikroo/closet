import { useTranslation } from "react-i18next";

import { clothingColor } from "@/shared/lib/clothing-color.js";
import { GarmentArt } from "@/shared/ui/garment-art.js";
import type { GarmentSummaryProps } from "@/shared/ui/garment-summary.types.js";

export function GarmentSummary({ item, slot }: GarmentSummaryProps) {
  const { t } = useTranslation();
  const details = [
    {
      key: "deck.colour",
      value:
        item?.primaryColor &&
        t("closet.colors." + item.primaryColor.toLowerCase(), item.primaryColor),
      swatch: item?.primaryColor,
    },
    {
      key: "experience.material",
      value: item?.material && t("deck.materials." + item.material.toLowerCase(), item.material),
    },
    { key: "deck.fit", value: item?.fit && t("experience." + item.fit) },
    { key: "experience.size", value: item?.size },
    { key: "experience.brand", value: item?.brand },
  ].filter(({ value }) => value?.trim());

  return (
    <>
      <div className="piece-photo">
        <GarmentArt
          slot={slot}
          category={item?.categorySlug}
          color={item?.primaryColor}
          imageUrl={item?.imageUrl}
          className="h-full"
        />
      </div>
      {details.length > 0 && (
        <dl>
          {details.map(({ key, value, swatch }) => (
            <div key={key}>
              <dt>{t(key)}</dt>
              <dd>
                {swatch && (
                  <i aria-hidden="true" style={{ backgroundColor: clothingColor(swatch) }} />
                )}
                <bdi>{value}</bdi>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}

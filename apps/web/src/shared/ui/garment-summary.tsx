import { useTranslation } from "react-i18next";

import { clothingColor } from "@/shared/lib/clothing-color.js";
import { GarmentArt } from "@/shared/ui/garment-art.js";
import type { GarmentSummaryProps } from "@/shared/ui/garment-summary.types.js";

export function GarmentSummary({ item, slot }: GarmentSummaryProps) {
  const { t } = useTranslation();
  const details = [
    [
      t("deck.colour"),
      item?.primaryColor &&
        t("closet.colors." + item.primaryColor.toLowerCase(), item.primaryColor),
    ],
    [
      t("experience.material"),
      item?.material && t("deck.materials." + item.material.toLowerCase(), item.material),
    ],
    [t("deck.fit"), item?.fit && t("experience." + item.fit)],
    [t("experience.size"), item?.size],
    [t("experience.brand"), item?.brand],
  ].filter(([, value]) => value?.trim());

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
          {details.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {label === t("deck.colour") && item && (
                  <i
                    aria-hidden="true"
                    style={{ backgroundColor: clothingColor(item.primaryColor) }}
                  />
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

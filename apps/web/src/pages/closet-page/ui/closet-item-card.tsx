import { resources } from "@closet/shared/copy";
import { cardDetails, seasonInk, typeSymbol } from "@closet/shared/wardrobe";
import { useTranslation } from "react-i18next";

import type { ClosetItemCardProps } from "@/pages/closet-page/ui/closet-item-card.types.js";
import { garmentName } from "@/shared/lib/garment-name.js";
import { GarmentArt } from "@/shared/ui/garment-art.js";
import { PieceIcon } from "@/shared/ui/piece-icon.js";

export function ClosetItemCard({ item, slotLabel, onOpen }: ClosetItemCardProps) {
  const { i18n } = useTranslation();
  const labels =
    resources[i18n.language.startsWith("fa") ? "fa-IR" : "en-GB"].translation.closet.seasons;
  const { caption, icons, seasonLabel } = cardDetails(item, slotLabel, labels, i18n.language);
  const title = garmentName(item, i18n.language);
  const description = [...new Set([slotLabel, item.brand?.trim(), seasonLabel])]
    .filter(Boolean)
    .join(" · ");
  return (
    <button
      type="button"
      className="md-state-layer wardrobe-piece flex h-full w-full flex-col overflow-hidden rounded-[22px] text-start"
      aria-haspopup="dialog"
      aria-label={title}
      title={description}
      onClick={onOpen}
    >
      <span className="wardrobe-content block w-full">
        <GarmentArt
          category={item.categorySlug}
          slot={item.slot}
          color={item.primaryColor}
          imageUrl={item.imageUrl}
          className="garment-drawing aspect-square max-h-44 p-4"
        />
        <span className="piece-caption">
          <bdi className="piece-title">{title}</bdi>
          <span className="piece-meta">
            <span className="piece-kind" title={slotLabel}>
              <PieceIcon name={typeSymbol(item)} />
            </span>
            <bdi className="piece-badge" title={caption}>
              {caption}
            </bdi>
            <span className="piece-seasons" title={seasonLabel} aria-label={seasonLabel} role="img">
              {icons.map((key) => (
                <PieceIcon key={key} name={key} ink={seasonInk[key]} />
              ))}
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}

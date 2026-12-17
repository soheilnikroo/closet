import { garmentName, materialLabel } from "@closet/shared/wardrobe";
import { Text } from "react-native";

import { useSession } from "../session/session";
import type { GarmentSheetProps } from "./garment-sheet.types";
import { colorName } from "./garment-sheet.utils";
import { s } from "./theme";
import { Action, Art, Sheet } from "./ui";

export function GarmentSheet({ item, category, close, actionLabel, onAction }: GarmentSheetProps) {
  const { c, lang, offline } = useSession();
  const description = [
    category ?? colorName(lang, item.primaryColor),
    item.brand,
    item.size,
    materialLabel(item.material, c.deck.materials),
    item.fit && c.experience[item.fit],
  ]
    .filter(Boolean)
    .join(" · ");
  const labels = [
    ...item.seasons.map((season) => c.closet.seasons[season]),
    ...(item.labels ?? []),
  ];
  return (
    <Sheet
      title={garmentName(item, lang)}
      close={close}
      footer={<Action label={actionLabel} disabled={offline} press={onAction} />}
    >
      <Art uri={item.imageUrl} color={item.primaryColor} height={260} />
      {description ? <Text style={s.h}>{description}</Text> : null}
      {labels.length ? <Text style={s.copy}>{labels.join(" · ")}</Text> : null}
    </Sheet>
  );
}

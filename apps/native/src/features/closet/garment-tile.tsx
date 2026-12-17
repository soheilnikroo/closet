import { cardDetails, seasonInk, typeSymbol, garmentName } from "@closet/shared/wardrobe";
import { Pressable, Text, View } from "react-native";

import type { GarmentTileProps } from "@/features/closet/garment-tile.types";
import { useSession } from "@/shared/session/session";
import { s } from "@/shared/ui/theme";
import { Art, PieceIcon } from "@/shared/ui/ui";

export function GarmentTile({ item, label, columns, open }: GarmentTileProps) {
  const { lang, c } = useSession();
  const { caption, icons, seasonLabel } = cardDetails(item, label, c.closet.seasons, lang);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={garmentName(item, lang)}
      accessibilityHint={[label, item.brand, seasonLabel].filter(Boolean).join(" · ")}
      style={{ width: `${100 / columns}%`, padding: 5 }}
      onPress={() => open(item)}
    >
      <View style={s.tile}>
        <Art uri={item.imageUrl} color={item.primaryColor} category={label} />
      </View>
      <View style={{ margin: 6, gap: 3 }}>
        <Text numberOfLines={1} style={s.label}>
          {garmentName(item, lang)}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <PieceIcon name={typeSymbol(item)} />
          {caption && (
            <Text numberOfLines={1} style={[s.copy, { flex: 1, fontSize: 12 }]}>
              {caption}
            </Text>
          )}
          {!caption && icons.length > 0 && (
            <View
              style={{
                width: 1,
                height: 14,
                marginHorizontal: 4,
                backgroundColor: "#d5ded6",
              }}
            />
          )}
          {icons.map((key) => (
            <PieceIcon key={key} name={key} ink={seasonInk[key]} />
          ))}
        </View>
      </View>
    </Pressable>
  );
}

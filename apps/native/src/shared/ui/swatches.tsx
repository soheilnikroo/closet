import { MANUAL_COLORS, clothingColor } from "@closet/shared/wardrobe";
import { View, Pressable } from "react-native";

import { useSession } from "@/shared/session/session";
import type { SwatchesProps } from "@/shared/ui/swatches.types";
import { s } from "@/shared/ui/theme";

export function Swatches({ color, choose }: SwatchesProps) {
  const { c } = useSession();
  const labels: Record<string, string> = c.closet.colors;
  return (
    <View style={s.row}>
      {MANUAL_COLORS.map((key) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={labels[key] ?? key}
          accessibilityState={{ selected: color === key }}
          key={key}
          style={[
            {
              width: 46,
              height: 46,
              justifyContent: "center",
              alignItems: "center",
              borderRadius: 23,
              borderWidth: 2,
              borderColor: "transparent",
            },
            key === color ? s.chosen : null,
          ]}
          onPress={() => choose(key)}
        >
          <View
            style={{
              width: 34,
              height: 34,
              borderWidth: 1,
              borderColor: "#0001",
              borderRadius: 20,
              backgroundColor: clothingColor(key),
            }}
          />
        </Pressable>
      ))}
    </View>
  );
}

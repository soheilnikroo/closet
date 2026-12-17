import { clothingPreferences } from "@closet/shared/wardrobe";
import { Pressable, Text, View } from "react-native";

import { useSession } from "../session/session";
import type { ClothingChoicesProps } from "./clothing-choices.types";
import { green, s } from "./theme";

export function ClothingChoices({ value, choose }: ClothingChoicesProps) {
  const { c } = useSession();
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{c.studio.clothingPreference}</Text>
      <View
        style={{ flexDirection: "row", padding: 3, borderRadius: 26, backgroundColor: "#e9eee5" }}
      >
        {clothingPreferences.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected: value === option }}
            onPress={() => choose(option)}
            style={{
              flex: 1,
              minHeight: 44,
              justifyContent: "center",
              alignItems: "center",
              borderRadius: 24,
              backgroundColor: option === value ? green : "transparent",
            }}
          >
            <Text
              style={{
                textAlign: "center",
                fontSize: 14,
                fontWeight: "600",
                color: option === value ? "white" : green,
              }}
            >
              {c.studio[option]}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

import { Pressable, Text } from "react-native";

import type { ActionProps } from "./action.types";
import { green, s } from "./theme";

export function Action({
  label,
  press,
  tone = "primary",
  disabled = false,
  selected,
  icon,
}: ActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, ...(selected === undefined ? {} : { selected }) }}
      disabled={disabled}
      onPress={press}
      style={({ pressed }) => [
        s.btn,
        {
          backgroundColor:
            tone === "plain"
              ? "transparent"
              : tone === "danger"
                ? "#fbe7df"
                : tone === "soft"
                  ? "#e9eee5"
                  : green,
          opacity: disabled ? 0.45 : pressed ? 0.7 : 1,
        },
      ]}
    >
      <Text
        style={[
          s.label,
          {
            fontSize: 15,
            textAlign: "center",
            color: tone === "primary" ? "white" : tone === "danger" ? "#9b3024" : green,
          },
        ]}
      >
        {icon ?? label}
      </Text>
    </Pressable>
  );
}

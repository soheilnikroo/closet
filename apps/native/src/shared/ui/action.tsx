import { Pressable, Text } from "react-native";

import type { ActionProps } from "@/shared/ui/action.types";
import { green, s } from "@/shared/ui/theme";

const colors = {
  primary: { background: green, text: "white" },
  soft: { background: "#e9eee5", text: green },
  danger: { background: "#fbe7df", text: "#9b3024" },
  plain: { background: "transparent", text: green },
};

export function Action({
  label,
  press,
  tone = "primary",
  disabled = false,
  selected,
  icon,
}: ActionProps) {
  const { background, text } = colors[tone];
  const opacity = disabled ? 0.45 : 1;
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
          backgroundColor: background,
          opacity: pressed && !disabled ? 0.7 : opacity,
        },
      ]}
    >
      <Text
        style={[
          s.label,
          {
            fontSize: 15,
            textAlign: "center",
            color: text,
          },
        ]}
      >
        {icon ?? label}
      </Text>
    </Pressable>
  );
}

import { View, Text, Pressable } from "react-native";

import type { WorkspaceTabsProps } from "@/layout/workspace-tabs.types";
import { s, green } from "@/shared/ui/theme";
export function WorkspaceTabs({ vertical, tabs, page, navigate }: WorkspaceTabsProps) {
  return (
    <View style={vertical ? { gap: 10 } : s.foot}>
      {tabs.map(([key, label]) => (
        <Pressable
          testID={"tab-" + key}
          accessibilityRole="tab"
          accessibilityState={{ selected: key === page }}
          key={key}
          style={[
            {
              justifyContent: "center",
              minHeight: 48,
              borderRadius: 18,
              backgroundColor: key === page ? "#dcebdc" : "transparent",
            },
            vertical ? {} : { flex: 1 },
          ]}
          onPress={() => navigate(key)}
        >
          <Text
            style={[s.label, { fontSize: vertical ? 16 : 13, textAlign: "center", color: green }]}
          >
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

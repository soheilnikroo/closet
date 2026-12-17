import { lookExplanation } from "@closet/shared/wardrobe";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { useSession } from "../../shared/session/session";
import { green, s } from "../../shared/ui/theme";
import type { LookReasonProps } from "./look-reason.types";

export function LookReason({ look }: LookReasonProps) {
  const { lang, c } = useSession();
  const [open, setOpen] = useState(false);
  return (
    <View
      style={{
        position: "absolute",
        bottom: 8,
        zIndex: 4,
        alignSelf: "center",
        width: "91%",
        alignItems: "center",
        gap: 6,
      }}
      pointerEvents="box-none"
    >
      {open ? (
        <View
          style={{
            backgroundColor: "#183d30",
            padding: 14,
            borderRadius: 18,
            maxWidth: 400,
            maxHeight: "100%",
          }}
        >
          <ScrollView style={{ maxHeight: 145 }}>
            <Text aria-live="polite" style={[s.copy, { color: "white" }]}>
              {lookExplanation(look, lang)}
            </Text>
          </ScrollView>
        </View>
      ) : null}
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        aria-expanded={open}
        accessibilityLabel={c.experience.whyOutfit}
        style={[s.btn, { backgroundColor: "white", minHeight: 44 }]}
      >
        <Text style={[s.label, { color: green }]}>
          ✧ {c.experience.whyOutfit} {open ? "⌄" : "⌃"}
        </Text>
      </Pressable>
    </View>
  );
}

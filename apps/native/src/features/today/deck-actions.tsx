import { Pressable, Text, View } from "react-native";

import { useSession } from "../../shared/session/session";
import { green, s } from "../../shared/ui/theme";
import type { DeckActionsProps } from "./deck-actions.types";
import type { DeckDecision } from "./deck.types";
const decisions: DeckDecision[] = ["dislike", "like"];
export function DeckActions({ disabled, decide }: DeckActionsProps) {
  const { c } = useSession();
  return (
    <View style={[s.row, { justifyContent: "center", gap: 36, padding: 18, direction: "ltr" }]}>
      {decisions.map((a) => (
        <Pressable
          key={a}
          accessibilityRole="button"
          accessibilityLabel={a === "like" ? c.today.like : c.deck.dislike}
          disabled={disabled}
          onPress={() => decide(a)}
          style={[
            s.btn,
            {
              width: 74,
              height: 74,
              borderRadius: 40,
              opacity: disabled ? 0.5 : 1,
              backgroundColor: a === "like" ? green : "#fae5dc",
            },
          ]}
        >
          <Text
            style={{ fontWeight: "600", fontSize: 36, color: a === "like" ? "white" : "#ad3525" }}
          >
            {a === "like" ? "♥" : "×"}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

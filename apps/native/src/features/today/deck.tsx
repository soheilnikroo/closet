import { garmentName } from "@closet/shared/wardrobe";
import { Pressable, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";

import { DeckActions } from "@/features/today/deck-actions";
import type { DeckProps } from "@/features/today/deck.types";
import { LookReason } from "@/features/today/look-reason";
import { useDeck } from "@/features/today/use-deck";
import { green, s } from "@/shared/ui/theme";
import { Art } from "@/shared/ui/ui";

export function Deck(props: DeckProps) {
  const { look, next, disabled, onPick } = props;
  const { c, lang, height, front, behind, like, dislike, decide, gesture } = useDeck(props);

  return (
    <View style={s.flex}>
      <GestureDetector gesture={gesture}>
        <View
          style={[
            s.flex,
            {
              marginHorizontal: 12,
              borderRadius: 28,
              overflow: "hidden",
              backgroundColor: "#efeee7",
            },
          ]}
          collapsable={false}
        >
          {[look, next].map((suggestion, index) => {
            if (!suggestion) {
              return null;
            }
            const active = index === 0;
            return (
              <Animated.View
                collapsable={false}
                key={suggestion.id}
                pointerEvents={active && !disabled ? "auto" : "none"}
                aria-hidden={!active}
                importantForAccessibility={active ? "auto" : "no-hide-descendants"}
                style={[
                  s.grid,
                  {
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: 0,
                    right: 0,
                    justifyContent: "center",
                    alignContent: "center",
                    zIndex: active ? 1 : 0,
                    backgroundColor: "#efeee7",
                  },
                  active ? front : behind,
                ]}
              >
                {suggestion.outfit.items.map((entry) => {
                  if (entry.item) {
                    return (
                      <Pressable
                        key={entry.clothingItemId}
                        style={{ width: "45%" }}
                        disabled={!active || disabled}
                        accessible={active}
                        importantForAccessibility={active ? "yes" : "no-hide-descendants"}
                        accessibilityRole={active ? "button" : undefined}
                        accessibilityLabel={active ? garmentName(entry.item, lang) : undefined}
                        onPress={() => {
                          if (entry.item) {
                            onPick(entry.item);
                          }
                        }}
                      >
                        <Art
                          uri={entry.item.imageUrl}
                          color={entry.item.primaryColor}
                          category={c.closet.slots[entry.role]}
                          height={Math.max(
                            52,
                            Math.min(
                              260,
                              (height - 250) / Math.ceil(suggestion.outfit.items.length / 2),
                            ),
                          )}
                        />
                      </Pressable>
                    );
                  }
                  return null;
                })}
              </Animated.View>
            );
          })}
          {!disabled && <LookReason key={look.id} look={look} />}
          {[1, -1].map((dir) => (
            <Animated.Text
              key={dir}
              pointerEvents="none"
              style={[
                s.title,
                {
                  position: "absolute",
                  top: 30,
                  zIndex: 2,
                  alignSelf: "center",
                  padding: 12,
                  borderWidth: 3,
                  borderRadius: 12,
                  backgroundColor: "white",
                  color: dir > 0 ? green : "#aa3728",
                },
                dir === 1 ? like : dislike,
              ]}
            >
              {dir === 1 ? c.today.like : c.deck.dislike}
            </Animated.Text>
          ))}
        </View>
      </GestureDetector>
      <DeckActions disabled={disabled} decide={decide} />
    </View>
  );
}

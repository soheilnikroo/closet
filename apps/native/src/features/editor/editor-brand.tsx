import { brands } from "@closet/shared/wardrobe";
import { Pressable, Text, ScrollView } from "react-native";

import type { PieceEditorSectionProps } from "@/features/editor/piece-editor.types";
import { s } from "@/shared/ui/theme";
import { Field, PieceIcon } from "@/shared/ui/ui";

export function EditorBrand({ state }: PieceEditorSectionProps) {
  const { c, brand, setBrand } = state;

  return (
    <>
      <Field
        label={c.experience.brand}
        value={brand}
        change={setBrand}
        placeholder={c.studio.brandHint}
      />
      <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 6 }}>
        {brands
          .filter((b) => b.toLowerCase().includes(brand.toLowerCase()))
          .map((b) => (
            <Pressable
              key={b}
              accessibilityRole="button"
              accessibilityLabel={b}
              accessibilityState={{ selected: brand === b }}
              style={[
                s.row,
                {
                  paddingHorizontal: 13,
                  borderRadius: 24,
                  minHeight: 44,
                  backgroundColor: brand === b ? "#dcebdc" : "#eef1eb",
                },
              ]}
              onPress={() => setBrand(b)}
            >
              <PieceIcon name="tag" />
              <Text style={s.label}>{b}</Text>
            </Pressable>
          ))}
      </ScrollView>
    </>
  );
}

import { fitPreferenceSchema } from "@closet/shared";
import { MANUAL_SEASONS } from "@closet/shared/wardrobe";
import { View, Text } from "react-native";

import type { PieceEditorSectionProps } from "@/features/editor/piece-editor.types";
import { s } from "@/shared/ui/theme";
import { Action, Field } from "@/shared/ui/ui";

export function EditorAttributes({ state }: PieceEditorSectionProps) {
  const { c, size, setSize, material, setMaterial, guide, seasons, chooseSeason, fit, setFit } =
    state;

  return (
    <>
      <Text style={s.h}>{c.studio.season}</Text>
      <View style={s.row}>
        {MANUAL_SEASONS.map((season) => (
          <Action
            label={c.closet.seasons[season]}
            key={season}
            tone={seasons.includes(season) ? "primary" : "soft"}
            press={() => chooseSeason(season)}
          />
        ))}
      </View>
      <Field
        label={c.experience.size}
        value={size}
        change={setSize}
        max={32}
        placeholder={guide.example}
        hint={c.garment.sizeHint}
      />
      <View style={s.row}>
        {guide.sizes.map((option) => (
          <Action
            key={option}
            label={option}
            selected={size === option}
            tone={size === option ? "primary" : "soft"}
            press={() => setSize(size === option ? "" : option)}
          />
        ))}
      </View>
      <Field
        label={c.experience.material}
        value={material}
        change={setMaterial}
        placeholder={c.garment.mixExample}
        hint={c.garment.fabricHint}
      />
      <View style={s.row}>
        {guide.materials.map((key) => {
          const labels: Record<string, string> = c.deck.materials;
          const option = labels[key] ?? key;
          const selected = material === option;
          return (
            <Action
              key={key}
              label={option}
              selected={selected}
              tone={selected ? "primary" : "soft"}
              press={() => setMaterial(selected ? "" : option)}
            />
          );
        })}
      </View>
      <Text style={s.h}>{c.deck.fit}</Text>
      <View style={s.row}>
        {fitPreferenceSchema.options.map((key) => (
          <Action
            label={c.experience[key]}
            key={key}
            tone={fit === key ? "primary" : "soft"}
            press={() => setFit(fit === key ? null : key)}
          />
        ))}
      </View>
    </>
  );
}

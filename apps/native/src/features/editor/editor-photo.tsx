import { View, Text } from "react-native";

import type { PieceEditorSectionProps } from "@/features/editor/piece-editor.types";
import { s } from "@/shared/ui/theme";
import { Art, Action } from "@/shared/ui/ui";

export function EditorPhoto({ state }: PieceEditorSectionProps) {
  const { c, step, busy, pick } = state;

  return (
    <>
      {step === "photo" && (
        <>
          <Text style={s.h}>{c.photoGuide.title}</Text>
          <View style={s.card}>
            <Art uri="/catalog/piece-0.webp" height={190} />
          </View>
          <Text style={s.copy}>
            {[c.photoGuide.light, c.photoGuide.frame, c.photoGuide.check].join("\n")}
          </Text>
          <Action disabled={busy} label={c.photoGuide.camera} press={() => void pick(true)} />
          <Action
            disabled={busy}
            label={c.photoGuide.gallery}
            tone="soft"
            press={() => void pick(false)}
          />
        </>
      )}
    </>
  );
}

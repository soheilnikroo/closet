import type { CategoryGroup } from "@closet/shared/wardrobe";
import { CLOSET_SLOTS } from "@closet/shared/wardrobe";
import { View, Text, ScrollView } from "react-native";

import { s } from "../../shared/ui/theme";
import { Art, Action, Field, ClothingChoices } from "../../shared/ui/ui";
import type { PieceEditorSectionProps } from "./piece-editor.types";

export function EditorCategory({ state }: PieceEditorSectionProps) {
  const {
    categories,
    c,
    fa,
    step,
    setStep,
    setOverride,
    group,
    setGroup,
    term,
    setTerm,
    preference,
    choices,
    type,
    setType,
    photo,
  } = state;

  return (
    <>
      {step === "type" ? (
        <>
          <Text style={s.h}>{c.closet.typeQuestion}</Text>
          <Text style={s.copy}>{c.studio.typeHint}</Text>
          {photo ? <Art uri={photo} /> : null}
          <ClothingChoices value={preference} choose={setOverride} />
          <Field label={c.studio.searchType} value={term} change={setTerm} />
          {!term.trim() ? (
            <ScrollView
              horizontal
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 6 }}
            >
              {(["popular", ...CLOSET_SLOTS] satisfies CategoryGroup[]).map((slot) => (
                <Action
                  key={slot}
                  label={slot === "popular" ? c.studio.popular : c.closet.slots[slot]}
                  selected={group === slot}
                  tone={group === slot ? "primary" : "soft"}
                  press={() => setGroup(slot)}
                />
              ))}
            </ScrollView>
          ) : null}
          {!categories.length ? (
            <Text>{c.common.error}</Text>
          ) : !choices.length ? (
            <Text style={s.copy}>{c.studio.noTypes}</Text>
          ) : null}
          <View style={s.grid}>
            {choices.map((cat) => (
              <Action
                key={cat.id}
                label={fa ? cat.nameFa : cat.name}
                tone={cat.id === type?.id ? "primary" : "soft"}
                press={() => {
                  setType(cat);
                  setStep("color");
                }}
              />
            ))}
          </View>
        </>
      ) : null}
    </>
  );
}

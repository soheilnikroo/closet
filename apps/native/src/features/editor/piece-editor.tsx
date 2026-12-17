import { View, Text } from "react-native";

import { EditorAttributes } from "@/features/editor/editor-attributes";
import { EditorBrand } from "@/features/editor/editor-brand";
import { EditorCategory } from "@/features/editor/editor-category";
import { EditorPhoto } from "@/features/editor/editor-photo";
import type { PieceEditorProps } from "@/features/editor/piece-editor.types";
import { usePieceEditor } from "@/features/editor/use-piece-editor";
import { Swatches } from "@/shared/ui/swatches";
import { s } from "@/shared/ui/theme";
import { Art, Action, Field, Sheet } from "@/shared/ui/ui";

export function PieceEditor(props: PieceEditorProps) {
  const state = usePieceEditor(props);
  const {
    item,
    close,
    c,
    step,
    setStep,
    type,
    color,
    setColor,
    setCustom,
    photo,
    confirm,
    setConfirm,
    busy,
    error,
    colors,
    typeName,
    name,
    commit,
    back,
  } = state;
  return (
    <Sheet
      key={step}
      title={item ? c.garment.edit : c.closet.add}
      close={() => {
        if (!busy) {
          close();
        }
      }}
      footer={
        <>
          <Action label={c.closet.back} tone="soft" disabled={busy} press={back} />
          {step === "review" && (
            <Action
              label={item ? c.closet.save : c.closet.confirm}
              press={() => void commit()}
              disabled={!name.trim() || !color || !type || busy}
            />
          )}
          {step === "color" && (
            <Action label={c.studio.next} disabled={!color} press={() => setStep("review")} />
          )}
        </>
      }
    >
      {error && (
        <Text accessibilityRole="alert" style={s.copy}>
          {error}
        </Text>
      )}
      {step === "start" && (
        <>
          <Art uri="/catalog/piece-5.webp" height={220} />
          <Text style={s.h}>{c.studio.start}</Text>
          <Action label={c.closet.photo} press={() => setStep("photo")} />
          <Action label={c.closet.manual} tone="soft" press={() => setStep("type")} />
        </>
      )}
      <EditorPhoto state={state} />
      <EditorCategory state={state} />
      {step === "color" && (
        <>
          <Text style={s.h}>{c.closet.colorQuestion}</Text>
          <Text style={s.copy}>{c.studio.colourHint}</Text>
          <Art uri={photo || item?.imageUrl} color={color} category={typeName} height={186} />
          <Text style={s.h}>{colors[color] ?? color}</Text>
          <Swatches color={color} choose={setColor} />
        </>
      )}
      {step === "review" && (
        <>
          <Art uri={photo || item?.imageUrl} color={color} category={typeName} height={164} />
          <View style={s.row}>
            <Action
              tone="soft"
              label={photo || item?.imageUrl ? c.studio.replace : c.studio.photo}
              press={() => setStep("photo")}
            />
            <Action
              label={[typeName, colors[color] ?? color].join(" · ")}
              tone="soft"
              press={() => setStep("type")}
            />
          </View>
          <Field label={c.closet.name} value={name} change={setCustom} max={160} />
          <EditorBrand state={state} />
          <EditorAttributes state={state} />
          {item && (
            <>
              <Action
                tone="danger"
                label={confirm ? c.challenge.confirm : c.closet.delete}
                disabled={busy}
                press={() => {
                  if (confirm) {
                    void commit(true);
                  } else {
                    setConfirm(true);
                  }
                }}
              />
              {confirm && (
                <Action tone="plain" label={c.profileEdit.cancel} press={() => setConfirm(false)} />
              )}
            </>
          )}
        </>
      )}
    </Sheet>
  );
}

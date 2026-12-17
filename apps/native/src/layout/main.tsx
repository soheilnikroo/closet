import { Stack } from "expo-router";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { Profile } from "@/features/account/profile";
import { PieceEditor } from "@/features/editor/piece-editor";
import type { MainProps } from "@/layout/main.types";
import { ScreenContext } from "@/layout/screen-context";
import { useMain } from "@/layout/use-main";
import { GarmentSheet } from "@/shared/ui/garment-sheet";
import { green, paper, s } from "@/shared/ui/theme";
import { Action } from "@/shared/ui/ui";
import { useReduceMotion } from "@/shared/ui/use-reduce-motion";

export function Main(props: MainProps) {
  const state = useMain(props);
  const reduce = useReduceMotion();
  const {
    swap,
    editorSaved,
    setupDone,
    logout,
    c,
    offline,
    fa,
    data,
    setup,
    name,
    setName,
    error,
    setError,
    retry,
    setRetry,
    editor,
    setEditor,
    inspect,
    setInspect,
    run,
    look,
  } = state;
  if (!data) {
    return (
      <View style={[s.body, { flex: 1, justifyContent: "center" }]}>
        {error && (
          <>
            <Text accessibilityRole="alert">{error}</Text>
            <Action label={c.experience.retry} press={() => setRetry(retry + 1)} />
            <Action label={fa ? "خروج" : "Sign out"} tone="plain" press={logout} />
          </>
        )}
        {!error && <ActivityIndicator color={green} />}
      </View>
    );
  }

  return (
    <View style={s.page}>
      {offline && (
        <Text
          accessibilityRole="alert"
          style={[s.label, { backgroundColor: "#fff0d4", padding: 10 }]}
        >
          {c.pwa.offlineBrowsing}
        </Text>
      )}
      {error && (
        <Pressable onPress={() => setError("")}>
          <Text accessibilityRole="alert" style={[s.label, { color: "#a12e21", padding: 10 }]}>
            {error}
          </Text>
        </Pressable>
      )}

      {setup && <Profile setup name={name} setName={setName} run={run} done={setupDone} />}
      {!setup && (
        <ScreenContext value={{ ...state, data }}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: paper },
              animation: reduce ? "none" : "default",
            }}
          />
        </ScreenContext>
      )}
      {editor && (
        <PieceEditor
          item={editor === "new" ? undefined : editor}
          categories={data.categories}
          close={() => setEditor(null)}
          saved={editorSaved}
        />
      )}
      {inspect && look && (
        <GarmentSheet
          item={inspect}
          close={() => setInspect(null)}
          actionLabel={c.deck.swap}
          onAction={swap}
        />
      )}
    </View>
  );
}

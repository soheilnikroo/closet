import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useLocal } from "@/features/auth/use-local";
import { Workspace } from "@/layout/workspace";
import { s } from "@/shared/ui/theme";
import { Action, Field } from "@/shared/ui/ui";

export function Local() {
  const {
    lang,
    toggleLanguage,
    c,
    profiles,
    id,
    name,
    setName,
    activate,
    session,
    current,
    create,
  } = useLocal();

  if (current) {
    return <Workspace key={id} session={session} local={current.name} demo={current.demo} />;
  }

  return (
    <SafeAreaView style={[s.screen, { direction: lang === "fa-IR" ? "rtl" : "ltr" }]}>
      <ScrollView
        contentContainerStyle={[s.body, { maxWidth: 560, width: "100%", alignSelf: "center" }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[s.row, { justifyContent: "space-between" }]}>
          <Text style={s.title}>{c.brand}</Text>
          <Action
            label={lang === "fa-IR" ? c.locale.switchToEn : c.locale.switchToFa}
            tone="soft"
            press={toggleLanguage}
          />
        </View>
        <Text style={[s.title, { fontSize: 34, lineHeight: 44 }]}>{c.home.title}</Text>
        <Text style={s.copy}>{c.home.subtitle}</Text>
        {profiles.map((p) => (
          <Action
            key={p.id}
            tone="soft"
            label={p.demo ? c.app.demo : p.name}
            press={() => activate(p.id)}
          />
        ))}
        <Field label={c.welcomeAuth.name} value={name} change={setName} />
        <Action disabled={!name.trim()} label={c.home.ctaStart} press={() => create(false)} />
        <Action label={c.experience.demoButton} tone="soft" press={() => create(true)} />
        <Text style={s.copy}>
          {c.challenge.demo} · {c.app.deviceHint}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

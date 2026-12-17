import type { StyleTag } from "@closet/shared";
import { ScrollView, Text, View } from "react-native";

import { s } from "../../shared/ui/theme";
import { Action, Field, ClothingChoices } from "../../shared/ui/ui";
import type { ProfileProps } from "./profile.types";
import { useProfile } from "./use-profile";

export function Profile(props: ProfileProps) {
  const { setup = false, name, setName } = props;
  const {
    c,
    fa,
    setLang,
    logout,
    offline,
    city,
    setCity,
    cities,
    search,
    setSearch,
    preference,
    setPreference,
    styles,
    toggleStyle,
    step,
    setStep,
    ready,
    failed,
    save,
  } = useProfile(props);

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
      {!setup ? (
        <>
          <Field value={name} change={setName} label={fa ? "نام" : "Display name"} />
          <Action
            label={fa ? "English" : "فارسی"}
            tone="soft"
            press={() => setLang(fa ? "en-GB" : "fa-IR")}
          />
        </>
      ) : null}
      {!setup || step === 0 ? (
        <>
          <ClothingChoices value={preference} choose={setPreference} />
          <Text style={s.h}>{c.onboarding.stylesTitle}</Text>
          <View style={s.row}>
            {(
              [
                "casual",
                "minimal",
                "classic",
                "smart_casual",
                "streetwear",
                "sporty",
                "formal",
              ] satisfies StyleTag[]
            ).map((key) => (
              <Action
                key={key}
                selected={styles.includes(key)}
                tone={styles.includes(key) ? "primary" : "soft"}
                label={c.onboarding.styles[key === "smart_casual" ? "smartCasual" : key]}
                press={() => toggleStyle(key)}
              />
            ))}
          </View>
        </>
      ) : null}
      {!setup || step === 1 ? (
        <>
          <Field label={c.onboarding.cityTitle} value={search} change={setSearch} />
          <View style={s.row}>
            {cities.map((item) => (
              <Action
                key={item.id}
                label={fa ? item.nameFa : item.name}
                tone={item.id === city ? "primary" : "soft"}
                press={() => setCity(item.id === city ? null : item.id)}
              />
            ))}
          </View>
        </>
      ) : null}
      {failed ? <Text style={s.copy}>{c.common.error}</Text> : null}
      {setup ? (
        step === 2 ? (
          <>
            <Text style={s.h}>{c.onboarding.clothingTitle}</Text>
            <Action label={c.closet["useSample"]} disabled={!ready} press={() => save(true)} />
            <Action
              label={c.onboarding.addLater}
              tone="soft"
              disabled={!ready}
              press={() => save()}
            />
          </>
        ) : (
          <Action label={c.studio.next} disabled={!ready} press={() => setStep(step + 1)} />
        )
      ) : (
        <Action disabled={!ready || offline} label={c.closet.save} press={() => save()} />
      )}
      {setup && step > 0 ? (
        <Action tone="plain" label={c.closet.back} press={() => setStep(step - 1)} />
      ) : null}
      <Action tone="plain" label={fa ? "خروج" : "Sign out"} press={logout} />
    </ScrollView>
  );
}

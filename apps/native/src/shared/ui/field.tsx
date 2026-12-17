import { Text, TextInput, View } from "react-native";

import type { FieldProps } from "@/shared/ui/field.types";
import { s } from "@/shared/ui/theme";

export function Field({ label, value, change, max = 120, placeholder, hint }: FieldProps) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCorrect={false}
        placeholder={placeholder}
        accessibilityHint={hint}
        style={s.input}
        value={value}
        maxLength={max}
        onChangeText={change}
      />
      {!!hint && <Text style={[s.copy, { fontSize: 13, lineHeight: 19 }]}>{hint}</Text>}
    </View>
  );
}

import { Text, View, ScrollView, Modal, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useSession } from "@/shared/session/session";
import { Action } from "@/shared/ui/action";
import type { SheetProps } from "@/shared/ui/sheet.types";
import { s } from "@/shared/ui/theme";
import { useReduceMotion } from "@/shared/ui/use-reduce-motion";

export function Sheet({ title, close, children, footer }: SheetProps) {
  const { c, fa } = useSession();
  const reduce = useReduceMotion();
  return (
    <Modal animationType={reduce ? "none" : "fade"} onRequestClose={close} visible>
      <SafeAreaView style={[s.screen, { direction: fa ? "rtl" : "ltr" }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={s.page}
        >
          <View style={s.top}>
            <Text accessibilityRole="header" style={s.title}>
              {title}
            </Text>
            <Action label={c.common.close} tone="plain" press={close} />
          </View>
          <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          {!!footer && <View style={s.foot}>{footer}</View>}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

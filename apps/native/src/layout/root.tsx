import { resources } from "@closet/shared/copy";
import { StatusBar } from "expo-status-bar";
import { lazy, Suspense } from "react";
import { ActivityIndicator, Text } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

import { Local } from "@/features/auth/local";
import { language } from "@/shared/session/language";
import { mock, server } from "@/shared/session/server";

const Live = lazy(() => import("@/features/auth/live"));

export default function RootLayout() {
  const key = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
  let sessionScreen: React.ReactNode;
  if (mock) {
    sessionScreen = <Local />;
  } else if (key && server.startsWith("https://")) {
    sessionScreen = (
      <Suspense fallback={<ActivityIndicator />}>
        <Live publishableKey={key} />
      </Suspense>
    );
  } else {
    sessionScreen = (
      <SafeAreaView>
        <Text>{resources[language()].translation.app.unavailable}</Text>
      </SafeAreaView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar />
      {sessionScreen}
    </GestureHandlerRootView>
  );
}

import { StatusBar } from "expo-status-bar";
import { lazy, Suspense } from "react";
import { ActivityIndicator, Text } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

import { Local } from "../features/auth/local";
import { mock, server } from "../shared/session/server";

const Live = lazy(() => import("../features/auth/live"));

export default function RootLayout() {
  const key = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar />
      {mock ? (
        <Local />
      ) : key && server.startsWith("https://") ? (
        <Suspense fallback={<ActivityIndicator />}>
          <Live publishableKey={key} />
        </Suspense>
      ) : (
        <SafeAreaView>
          <Text>Configure a secure API URL and Clerk publishable key.</Text>
        </SafeAreaView>
      )}
    </GestureHandlerRootView>
  );
}

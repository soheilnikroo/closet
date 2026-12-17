import { AuthView } from "@clerk/expo-native-components";
import { ActivityIndicator } from "react-native";

import { useGate } from "@/features/auth/use-gate";
import { Workspace } from "@/layout/workspace";

export function Gate() {
  const { isLoaded, session } = useGate();

  if (!isLoaded) {
    return <ActivityIndicator />;
  }

  if (session) {
    return <Workspace key={session.id} session={session} />;
  }
  return <AuthView />;
}

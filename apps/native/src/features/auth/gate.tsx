import { AuthView } from "@clerk/expo-native-components";
import { ActivityIndicator } from "react-native";

import { Workspace } from "../../layout/workspace";
import { useGate } from "./use-gate";

export function Gate() {
  const { isLoaded, session } = useGate();

  if (!isLoaded) {
    return <ActivityIndicator />;
  }

  return session ? <Workspace key={session.id} session={session} /> : <AuthView />;
}

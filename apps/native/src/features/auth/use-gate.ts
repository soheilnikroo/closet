import { useAuth } from "@clerk/expo";
import { clearSnapshots, snapshotScope } from "@closet/shared/snapshots";
import { useMemo } from "react";

import { server } from "@/shared/session/server";

export function useGate() {
  const { isLoaded, userId, getToken, signOut } = useAuth();
  const session = useMemo(() => {
    if (userId) {
      return {
        id: userId,
        token: () => getToken(),
        logout: async () => {
          await clearSnapshots(snapshotScope(server, userId));
          await signOut();
        },
      };
    }
    return null;
  }, [userId, getToken, signOut]);
  return { isLoaded, session };
}

import { useAuth } from "@clerk/clerk-react";
import { useMemo, useEffect } from "react";

import { getApiBaseUrl } from "@/shared/config";
import { type GetAuthToken } from "@/shared/hooks";
import {
  readOfflineAccount,
  rememberOfflineAccount,
} from "@/shared/lib/offline/offline-context.js";
import { clearSnapshots, snapshotScope } from "@/shared/lib/offline/snapshot-cache.js";

/**
 * Bridges Clerk `getToken` into the API client. While Clerk is still hydrating
 * after a refresh, returns null so callers do not send a stale/empty Bearer.
 */
export function useClerkToken() {
  const { isLoaded, getToken, userId } = useAuth();
  useEffect(() => {
    if (!isLoaded) {
      return;
    }
    const previous = readOfflineAccount();
    if (previous && previous !== userId) {
      void clearSnapshots(snapshotScope(getApiBaseUrl(), previous));
    }
    rememberOfflineAccount(userId ?? null);
  }, [isLoaded, userId]);

  const value = useMemo<GetAuthToken>(() => {
    return async () => {
      if (!isLoaded) {
        return null;
      }
      return getToken();
    };
  }, [getToken, isLoaded]);

  return { account: isLoaded ? (userId ?? null) : null, getToken: value };
}

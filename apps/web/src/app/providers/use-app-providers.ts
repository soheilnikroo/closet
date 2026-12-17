import { useEffect, useState } from "react";

import { useMaterialRipple } from "@/app/providers/use-material-ripple.js";
import { getOptionalClerkPublishableKey, initI18n, i18n, isClerkEnabled } from "@/shared/index.js";
import { demoIdentity } from "@/shared/lib/demo-session.js";
import { readOfflineAccount, useOffline } from "@/shared/lib/offline/offline-context.js";

export function useAppProviders() {
  useMaterialRipple();

  const offline = useOffline();
  const offlineAccount = offline ? readOfflineAccount() : null;
  const [ready, setReady] = useState(i18n.isInitialized);
  const publishableKey = getOptionalClerkPublishableKey();
  const clerkEnabled = isClerkEnabled();
  const [demo] = useState(() => {
    const id = clerkEnabled ? null : demoIdentity();
    return { id, getToken: async () => id };
  });

  useEffect(() => {
    let cancelled = false;

    void initI18n().then(() => {
      if (!cancelled) {
        setReady(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);
  return { offline, offlineAccount, ready, publishableKey, clerkEnabled, demo };
}

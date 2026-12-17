import { createApiClient } from "@closet/shared/client";
import { queryDefaults } from "@closet/shared/state";
import { QueryClient } from "@tanstack/react-query";
import { useNetworkState } from "expo-network";
import { useMemo, useState } from "react";

import type { WorkspaceProps } from "@/layout/workspace.types";
import { language } from "@/shared/session/language";
import { server } from "@/shared/session/server";
import { newClosetStore, type Language } from "@/shared/session/session";
import { storage } from "@/shared/session/storage";

export function useWorkspace({ session }: WorkspaceProps) {
  const [store] = useState(newClosetStore);
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: queryDefaults } }));
  const [lang, setLang] = useState(language);
  const network = useNetworkState();
  const offline = network.isConnected === false || network.isInternetReachable === false;
  const api = useMemo(
    () =>
      createApiClient({
        baseUrl: server,
        getToken: session.token,
        offlineAccount: session.id,
        offlineOnly: offline,
      }),
    [session, offline],
  );

  const context = useMemo(
    () => ({
      store,
      api,
      lang,
      setLang: (locale: Language) => {
        storage.set("language", locale);
        setLang(locale);
      },
      url: server,
      session,
      offline,
    }),
    [store, api, lang, session, offline],
  );
  return { client, lang, context };
}

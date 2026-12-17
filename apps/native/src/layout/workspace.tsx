import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaView } from "react-native-safe-area-context";

import { Main } from "@/layout/main";
import { useWorkspace } from "@/layout/use-workspace";
import type { WorkspaceProps } from "@/layout/workspace.types";
import { SessionContext } from "@/shared/session/session";
import { s } from "@/shared/ui/theme";

export function Workspace(props: WorkspaceProps) {
  const { local, demo } = props;
  const { client, lang, context } = useWorkspace(props);

  return (
    <QueryClientProvider client={client}>
      <SessionContext.Provider value={context}>
        <SafeAreaView style={[s.screen, { direction: lang === "fa-IR" ? "rtl" : "ltr" }]}>
          <Main local={local} demo={demo} />
        </SafeAreaView>
      </SessionContext.Provider>
    </QueryClientProvider>
  );
}
export type { Run } from "@/layout/workspace.types";

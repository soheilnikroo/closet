import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaView } from "react-native-safe-area-context";

import { SessionContext } from "../shared/session/session";
import { s } from "../shared/ui/theme";
import { Main } from "./main";
import { useWorkspace } from "./use-workspace";
import type { WorkspaceProps } from "./workspace.types";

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
export type { Run } from "./workspace.types";
